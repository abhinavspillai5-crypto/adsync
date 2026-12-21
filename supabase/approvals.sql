-- ADSYNC: real client approvals. Run after portal.sql, projects.sql and proof_pins.sql. Safe to re-run.
--   * Only a client member can approve or request changes, through portal_client_decide_approval().
--     The agency can no longer write a decision itself, so "Approved by" always means the client said so.
--   * Each decision is saved against the version the client saw, with who, when and their note,
--     in portal_approval_events (read-only to everyone; only the functions below can add rows).
--   * The agency starts the next round with portal_agency_reopen_approval(), usually with a new version.
--   No service key is involved: both functions check the caller with auth.uid() and the existing helpers.

alter table public.portal_approvals
  add column if not exists decided_by_name text not null default '' check (char_length(decided_by_name) <= 120),
  add column if not exists decided_at      timestamptz,
  add column if not exists decision_note   text not null default '' check (char_length(decision_note) <= 500);

create table if not exists public.portal_approval_events (
  id          uuid primary key default gen_random_uuid(),
  approval_id uuid not null references public.portal_approvals (id) on delete cascade,
  version     text not null default '' check (char_length(version) <= 12),
  action      text not null check (action in ('Approved', 'Changes requested', 'Reopened')),
  note        text not null default '' check (char_length(note) <= 500),
  actor_id    uuid default auth.uid() references auth.users (id) on delete set null,
  actor_name  text not null default '' check (char_length(actor_name) <= 120),
  role        text not null check (role in ('Client', 'Team')),
  created_at  timestamptz not null default now()
);
create index if not exists portal_approval_events_approval_idx on public.portal_approval_events (approval_id, created_at);
alter table public.portal_approval_events enable row level security;
revoke all on public.portal_approval_events from anon, public, authenticated;
grant select on public.portal_approval_events to authenticated;
drop policy if exists "approval events: read" on public.portal_approval_events;
create policy "approval events: read" on public.portal_approval_events for select to authenticated using (
  approval_id in (select a.id from public.portal_approvals a
    where a.client_id in (select public.portal_owned_client_ids()) or a.client_id in (select public.portal_member_client_ids())));

-- Decision fields can only be written by the two functions below (they set app.approval_decide for one statement).
-- A decided approval also keeps its version, so a decision can't silently move to a different file.
create or replace function public.portal_approvals_guard()
returns trigger language plpgsql set search_path = '' as $$
begin
  if coalesce(current_setting('app.approval_decide', true), '') = '1' then return new; end if;
  if tg_op = 'INSERT' then
    new.decision := null; new.decided_by_name := ''; new.decided_at := null; new.decision_note := '';
    return new;
  end if;
  if (new.decision, new.decided_by_name, new.decided_at, new.decision_note)
     is distinct from (old.decision, old.decided_by_name, old.decided_at, old.decision_note) then
    raise exception 'Only the client can approve or request changes';
  end if;
  if old.decision is not null and new.version is distinct from old.version then
    raise exception 'This version has been decided. Reopen it for a new version instead';
  end if;
  return new;
end $$;
drop trigger if exists portal_approvals_guard_trg on public.portal_approvals;
create trigger portal_approvals_guard_trg before insert or update on public.portal_approvals
  for each row execute function public.portal_approvals_guard();

-- Client decides. Approve needs every must-change pin fixed; Request changes needs a note or an open must-change pin.
create or replace function public.portal_client_decide_approval(p_id uuid, p_decision text, p_note text default '')
returns void language plpgsql security definer set search_path = '' as $$
declare a record; who text; v_note text := left(btrim(coalesce(p_note, '')), 500); open_must int;
begin
  if p_decision not in ('Approved', 'Changes requested') then raise exception 'Not a valid decision'; end if;
  v_note := regexp_replace(v_note, '[[:cntrl:]]+', ' ', 'g');
  select x.* into a from public.portal_approvals x
    where x.id = p_id and x.client_id in (select public.portal_member_client_ids())
      and x.client_id not in (select public.portal_owned_client_ids());
  if not found then raise exception 'This item is not waiting for you'; end if;
  if a.decision is not null then raise exception 'This item has already been decided'; end if;
  if a.stage <> 'Client review' then raise exception 'This item is not ready for your review yet'; end if;
  select count(*) into open_must from public.portal_pins p where p.approval_id = p_id and p.kind = 'must' and p.status = 'Open';
  if p_decision = 'Approved' and open_must > 0 then
    raise exception 'Some must-change feedback is still open, so this can''t be approved yet';
  end if;
  if p_decision = 'Changes requested' and v_note = '' and open_must = 0 then
    raise exception 'Say what needs to change';
  end if;
  select left(coalesce(nullif(p.full_name, ''), 'Client'), 120) into who from public.profiles p where p.id = (select auth.uid());
  who := coalesce(who, 'Client');
  perform set_config('app.approval_decide', '1', true);
  update public.portal_approvals
     set decision = p_decision, decided_by_name = who, decided_at = now(), decision_note = v_note
   where id = p_id;
  perform set_config('app.approval_decide', '', true);
  insert into public.portal_approval_events (approval_id, version, action, note, actor_id, actor_name, role)
    values (p_id, a.version, p_decision, v_note, (select auth.uid()), who, 'Client');
  -- A project's final sign-off moves the project: approved -> Completed, changes requested -> back to Active.
  if a.project_id is not null then
    update public.portal_projects set status = case when p_decision = 'Approved' then 'Completed' else 'Active' end
     where id = a.project_id;
  end if;
end $$;
revoke execute on function public.portal_client_decide_approval(uuid, text, text) from public, anon;
grant execute on function public.portal_client_decide_approval(uuid, text, text) to authenticated;

-- Agency starts the next round: clears the decision (the trail keeps it), optionally with a new version name.
create or replace function public.portal_agency_reopen_approval(p_id uuid, p_version text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare a record; who text; v text := nullif(btrim(coalesce(p_version, '')), '');
begin
  if v is not null and (char_length(v) > 12 or v ~ '[[:cntrl:]]') then raise exception 'Use a short version name, like v2'; end if;
  select x.* into a from public.portal_approvals x
    where x.id = p_id and x.client_id in (select public.portal_owned_client_ids());
  if not found then raise exception 'You can only reopen your own clients'' items'; end if;
  if a.decision is null then raise exception 'This item is still waiting for the client'; end if;
  select left(coalesce(nullif(p.full_name, ''), 'Agency'), 120) into who from public.profiles p where p.id = (select auth.uid());
  who := coalesce(who, 'Agency');
  perform set_config('app.approval_decide', '1', true);
  update public.portal_approvals
     set decision = null, decided_by_name = '', decided_at = null, decision_note = '',
         version = coalesce(v, version), stage = 'Client review', requested_on = current_date
   where id = p_id;
  perform set_config('app.approval_decide', '', true);
  insert into public.portal_approval_events (approval_id, version, action, note, actor_id, actor_name, role)
    values (p_id, coalesce(v, a.version), 'Reopened', '', (select auth.uid()), who, 'Team');
  if a.project_id is not null then
    update public.portal_projects set status = 'Ready for sign-off' where id = a.project_id;
  end if;
end $$;
revoke execute on function public.portal_agency_reopen_approval(uuid, text) from public, anon;
grant execute on function public.portal_agency_reopen_approval(uuid, text) to authenticated;
