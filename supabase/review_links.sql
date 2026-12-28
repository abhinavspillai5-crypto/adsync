-- ADSYNC: approve from a link, no login. Run after approvals.sql, approval_files.sql and team.sql. Safe to re-run.
--   * The agency (owner or teammate) makes a review link for ONE approval. The link holds a long random key.
--     Only a fingerprint (sha256) of the key is stored, so even someone who reads the table can't rebuild a link.
--   * Whoever opens the link sees that one item and nothing else: its title, version, files, pins and history.
--     They can pin feedback and approve or request changes, under the name they type. The record says it came
--     through a review link, so nobody mistakes a typed name for a signed-in client.
--   * A link stops working when it expires (7 days by default, at most 30) or when the agency turns it off.
--     It keeps pointing at the same item, so after "Send a new version" the same link shows the new version.
--   * Someone signed in as the agency can't decide through a link: only the client decides.
--   * Files stay in the private bucket. A visitor without an account can get a short-lived signed link only for files
--     of an item with a working review link, and only by knowing the file's full path, which only the link shows.
--   No service key is involved.

alter table public.portal_pins alter column author_id drop not null; -- link pins have no account behind them

create table if not exists public.portal_review_links (
  id             uuid primary key default gen_random_uuid(),
  approval_id    uuid not null references public.portal_approvals (id) on delete cascade,
  token_hash     text not null unique check (char_length(token_hash) = 64),
  created_by     uuid default auth.uid() references auth.users (id) on delete set null,
  created_at     timestamptz not null default now(),
  expires_at     timestamptz not null default now() + interval '7 days',
  revoked_at     timestamptz,
  last_opened_at timestamptz,
  opens          integer not null default 0
);
create index if not exists portal_review_links_approval_idx on public.portal_review_links (approval_id);
alter table public.portal_review_links enable row level security;
revoke all on public.portal_review_links from anon, public, authenticated;
grant select on public.portal_review_links to authenticated; -- read only; changes go through the functions below
drop policy if exists "review links: agency read" on public.portal_review_links;
create policy "review links: agency read" on public.portal_review_links for select to authenticated using (
  approval_id in (select a.id from public.portal_approvals a where a.client_id in (select public.portal_agency_client_ids())));

create or replace function public.portal_link_hash(p_token text)
returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex')
$$;
revoke execute on function public.portal_link_hash(text) from public, anon, authenticated;

-- The approval a working link points at, or null.
create or replace function public.portal_link_approval(p_token text)
returns uuid language sql stable security definer set search_path = '' as $$
  select l.approval_id from public.portal_review_links l
  where char_length(coalesce(p_token, '')) between 40 and 100
    and l.token_hash = public.portal_link_hash(p_token) and l.revoked_at is null and l.expires_at > now()
  limit 1
$$;
revoke execute on function public.portal_link_approval(text) from public, anon, authenticated;

-- Agency: make a link. Returns the key once; it can't be shown again.
create or replace function public.portal_review_link_create(p_approval uuid, p_days integer default 7)
returns text language plpgsql security definer set search_path = '' as $$
declare tok text; d integer := least(greatest(coalesce(p_days, 7), 1), 30);
begin
  if not exists (select 1 from public.portal_approvals a where a.id = p_approval and a.client_id in (select public.portal_agency_client_ids())) then
    raise exception 'You can only share your own clients'' items';
  end if;
  if (select count(*) from public.portal_review_links l where l.approval_id = p_approval and l.revoked_at is null and l.expires_at > now()) >= 10 then
    raise exception 'This item already has 10 working links. Turn some off first';
  end if;
  tok := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.portal_review_links (approval_id, token_hash, created_by, expires_at)
    values (p_approval, public.portal_link_hash(tok), (select auth.uid()), now() + make_interval(days => d));
  return tok;
end $$;
revoke execute on function public.portal_review_link_create(uuid, integer) from public, anon;
grant execute on function public.portal_review_link_create(uuid, integer) to authenticated;

-- Agency: turn a link off. It can't be turned back on; make a new one instead.
create or replace function public.portal_review_link_revoke(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.portal_review_links l set revoked_at = now()
   where l.id = p_id and l.revoked_at is null
     and l.approval_id in (select a.id from public.portal_approvals a where a.client_id in (select public.portal_agency_client_ids()));
  if not found then raise exception 'Link not found, or already off'; end if;
end $$;
revoke execute on function public.portal_review_link_revoke(uuid) from public, anon;
grant execute on function public.portal_review_link_revoke(uuid) to authenticated;

-- Visitor: what the link shows. Only this item; no ids of other clients, invoices or people.
create or replace function public.portal_link_view(p_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare aid uuid := public.portal_link_approval(p_token); out jsonb;
begin
  if aid is null then raise exception 'This review link has expired or was turned off. Ask your agency for a new one'; end if;
  update public.portal_review_links set last_opened_at = now(), opens = opens + 1
   where token_hash = public.portal_link_hash(p_token);
  select jsonb_build_object(
    'id', a.id, 'title', a.title, 'kind', a.kind, 'version', a.version, 'stage', a.stage, 'note', a.note,
    'decision', a.decision, 'decided_by_name', a.decided_by_name, 'decided_at', a.decided_at, 'decision_note', a.decision_note,
    'expires_at', (select l.expires_at from public.portal_review_links l where l.token_hash = public.portal_link_hash(p_token)),
    'client', jsonb_build_object('name', c.name, 'brand_a', c.brand_a, 'brand_b', c.brand_b, 'agency', coalesce(nullif(w.name, ''), 'Your agency')),
    'files', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'approval_id', f.approval_id, 'version', f.version, 'path', f.path,
                'name', f.name, 'mime', f.mime, 'size_bytes', f.size_bytes, 'created_at', f.created_at) order by f.created_at)
              from public.portal_approval_files f where f.approval_id = a.id), '[]'::jsonb),
    'pins', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'approval_id', p.approval_id, 'kind', p.kind, 'body', p.body,
                'status', p.status, 'role', p.role, 'author_name', p.author_name, 'file_id', p.file_id, 'x', p.x, 'y', p.y,
                'created_at', p.created_at) order by p.created_at)
              from public.portal_pins p where p.approval_id = a.id), '[]'::jsonb),
    'events', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'approval_id', e.approval_id, 'version', e.version,
                'action', e.action, 'note', e.note, 'actor_name', e.actor_name, 'role', e.role, 'created_at', e.created_at) order by e.created_at)
              from public.portal_approval_events e where e.approval_id = a.id), '[]'::jsonb))
  into out
  from public.portal_approvals a
  join public.portal_clients c on c.id = a.client_id
  left join public.workspaces w on w.owner_id = c.owner_id
  where a.id = aid;
  return out;
end $$;
revoke execute on function public.portal_link_view(text) from public;
grant execute on function public.portal_link_view(text) to anon, authenticated;

-- Shared checks for the two visitor actions: a typed name, and the item still open for the client.
create or replace function public.portal_link_name(p_name text)
returns text language plpgsql immutable set search_path = '' as $$
declare n text := btrim(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]]+', ' ', 'g'));
begin
  if char_length(n) < 2 then raise exception 'Type your name so your agency knows who this is'; end if;
  return left(n, 60);
end $$;
revoke execute on function public.portal_link_name(text) from public, anon, authenticated;

-- Visitor: pin feedback.
create or replace function public.portal_link_pin(p_token text, p_name text, p_kind text, p_body text,
                                                  p_file_id uuid default null, p_x numeric default null, p_y numeric default null)
returns void language plpgsql security definer set search_path = '' as $$
declare aid uuid := public.portal_link_approval(p_token); a record; who text := public.portal_link_name(p_name);
        b text := btrim(regexp_replace(coalesce(p_body, ''), '[[:cntrl:]]+', ' ', 'g'));
begin
  if aid is null then raise exception 'This review link has expired or was turned off. Ask your agency for a new one'; end if;
  select x.decision, x.stage into a from public.portal_approvals x where x.id = aid;
  if a.decision is not null then raise exception 'This item has been decided, so pins are closed'; end if;
  if a.stage <> 'Client review' then raise exception 'This item is not ready for your review yet'; end if;
  if (select count(*) from public.portal_pins p where p.approval_id = aid and p.author_id is null) >= 200 then
    raise exception 'This item has too many comments from links. Ask your agency to tidy it up';
  end if;
  insert into public.portal_pins (approval_id, kind, body, author_id, author_name, file_id, x, y)
    values (aid, p_kind, left(b, 300), null, left(who || ' (link)', 80), p_file_id, p_x, p_y);
end $$;
revoke execute on function public.portal_link_pin(text, text, text, text, uuid, numeric, numeric) from public;
grant execute on function public.portal_link_pin(text, text, text, text, uuid, numeric, numeric) to anon, authenticated;

-- Visitor: approve or request changes. Same rules as a signed-in client.
create or replace function public.portal_link_decide(p_token text, p_name text, p_decision text, p_note text default '')
returns void language plpgsql security definer set search_path = '' as $$
declare aid uuid := public.portal_link_approval(p_token); a record; who text; open_must int;
        v_note text := left(btrim(regexp_replace(coalesce(p_note, ''), '[[:cntrl:]]+', ' ', 'g')), 500);
begin
  if aid is null then raise exception 'This review link has expired or was turned off. Ask your agency for a new one'; end if;
  if p_decision not in ('Approved', 'Changes requested') then raise exception 'Not a valid decision'; end if;
  who := public.portal_link_name(p_name) || ' (review link)';
  select x.* into a from public.portal_approvals x where x.id = aid;
  if a.client_id in (select public.portal_agency_client_ids()) then
    raise exception 'You are signed in as the agency. Only the client can decide; send them the link';
  end if;
  if a.decision is not null then raise exception 'This item has already been decided'; end if;
  if a.stage <> 'Client review' then raise exception 'This item is not ready for your review yet'; end if;
  select count(*) into open_must from public.portal_pins p where p.approval_id = aid and p.kind = 'must' and p.status = 'Open';
  if p_decision = 'Approved' and open_must > 0 then
    raise exception 'Some must-change feedback is still open, so this can''t be approved yet';
  end if;
  if p_decision = 'Changes requested' and v_note = '' and open_must = 0 then raise exception 'Say what needs to change'; end if;
  perform set_config('app.approval_decide', '1', true);
  update public.portal_approvals set decision = p_decision, decided_by_name = who, decided_at = now(), decision_note = v_note where id = aid;
  perform set_config('app.approval_decide', '', true);
  insert into public.portal_approval_events (approval_id, version, action, note, actor_id, actor_name, role)
    values (aid, a.version, p_decision, v_note, (select auth.uid()), who, 'Client');
  if a.project_id is not null then
    update public.portal_projects set status = case when p_decision = 'Approved' then 'Completed' else 'Active' end where id = a.project_id;
  end if;
end $$;
revoke execute on function public.portal_link_decide(text, text, text, text) from public;
grant execute on function public.portal_link_decide(text, text, text, text) to anon, authenticated;

-- Storage: a visitor may open a file only with the key of a working review link for that very item. The app sends the key
-- in the x-review-token header; without it nothing opens. (It used to be enough that the item had some working link,
-- which let anyone list and open those files.)
create or replace function public.portal_link_file_open(p_path text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.portal_approval_files f join public.portal_review_links l on l.approval_id = f.approval_id
                 where f.path = p_path and l.revoked_at is null and l.expires_at > now()
                 and l.token_hash = public.portal_link_hash(nullif(nullif(current_setting('request.headers', true), '')::json ->> 'x-review-token', '')))
$$;
revoke execute on function public.portal_link_file_open(text) from public;
grant execute on function public.portal_link_file_open(text) to anon, authenticated;
drop policy if exists "approval files: link read" on storage.objects;
create policy "approval files: link read" on storage.objects for select to anon, authenticated using (
  bucket_id = 'approval-files' and public.portal_link_file_open(name));
