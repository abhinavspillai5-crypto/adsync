-- ADSYNC: client request form. A client opens the agency's request link (no login) and writes what they need.
-- Run after portal.sql and team.sql. Safe to re-run. Only adds things; nothing existing is changed.

create table if not exists public.portal_request_links (
  owner_id   uuid primary key references auth.users (id) on delete cascade,
  token      text not null unique check (char_length(token) between 40 and 100),
  created_at timestamptz not null default now()
);
alter table public.portal_request_links enable row level security;
revoke all on public.portal_request_links from anon, public, authenticated; -- read through the function below

create table if not exists public.portal_requests (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references auth.users (id) on delete cascade,
  from_name   text not null check (char_length(from_name) between 2 and 60),
  business    text not null check (char_length(business) between 2 and 120),
  phone       text not null default '' check (char_length(phone) <= 20),
  what        text not null check (char_length(what) between 2 and 40),
  size        text not null default '' check (char_length(size) <= 40),
  details     text not null check (char_length(details) between 5 and 1000),
  need_by     date,
  sample_link text not null default '' check (char_length(sample_link) <= 300 and (sample_link = '' or sample_link ~* '^https?://')),
  status      text not null default 'New' check (status in ('New', 'Assigned', 'Closed')),
  assignee    text not null default '' check (char_length(assignee) <= 80),
  client_id   uuid references public.portal_clients (id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists portal_requests_owner_idx on public.portal_requests (owner_id, created_at desc);
alter table public.portal_requests enable row level security;
revoke all on public.portal_requests from anon, public, authenticated;
grant select on public.portal_requests to authenticated;
grant update (status, assignee, client_id) on public.portal_requests to authenticated;

-- The owner sees all their requests. A teammate sees one once it belongs to a client they work on.
do $$ begin
  create policy "requests: agency read" on public.portal_requests for select to authenticated using (
    owner_id = (select auth.uid()) or client_id in (select public.portal_agency_client_ids()));
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "requests: owner update" on public.portal_requests for update to authenticated
    using (owner_id = (select auth.uid()))
    with check (owner_id = (select auth.uid()) and (client_id is null or client_id in (select public.portal_owned_client_ids())));
exception when duplicate_object then null; end $$;

-- Agency owner: my request link key (made the first time, then always the same).
create or replace function public.portal_request_link()
returns text language plpgsql security definer set search_path = '' as $$
declare tok text; uid uuid := auth.uid();
begin
  if uid is null or not exists (select 1 from public.workspaces w where w.owner_id = uid) then
    raise exception 'Set up your agency workspace first';
  end if;
  insert into public.portal_request_links (owner_id, token)
    values (uid, replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''))
    on conflict (owner_id) do nothing;
  select l.token into tok from public.portal_request_links l where l.owner_id = uid;
  return tok;
end $$;
revoke execute on function public.portal_request_link() from public, anon;
grant execute on function public.portal_request_link() to authenticated;

-- Visitor: only the agency's name.
create or replace function public.portal_request_agency(p_token text)
returns text language sql stable security definer set search_path = '' as $$
  select coalesce(nullif(w.name, ''), 'Your agency') from public.portal_request_links l
  join public.workspaces w on w.owner_id = l.owner_id where l.token = p_token
$$;
revoke execute on function public.portal_request_agency(text) from public;
grant execute on function public.portal_request_agency(text) to anon, authenticated;

-- Visitor: send a request. The table checks the lengths; this checks the link and limits the volume.
create or replace function public.portal_request_send(p_token text, p jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare owner uuid;
        clean text := '[[:cntrl:]]+';
begin
  select l.owner_id into owner from public.portal_request_links l where l.token = p_token;
  if owner is null then raise exception 'This request link does not work. Ask your agency for a new one'; end if;
  if (select count(*) from public.portal_requests r where r.owner_id = owner and r.created_at > now() - interval '1 day') >= 30 then
    raise exception 'Too many requests today. Please message your agency instead';
  end if;
  insert into public.portal_requests (owner_id, from_name, business, phone, what, size, details, need_by, sample_link)
  values (owner,
    left(btrim(regexp_replace(coalesce(p ->> 'from_name', ''), clean, ' ', 'g')), 60),
    left(btrim(regexp_replace(coalesce(p ->> 'business', ''), clean, ' ', 'g')), 120),
    left(btrim(regexp_replace(coalesce(p ->> 'phone', ''), '[^0-9+ ]', '', 'g')), 20),
    left(btrim(coalesce(p ->> 'what', '')), 40),
    left(btrim(coalesce(p ->> 'size', '')), 40),
    left(btrim(coalesce(p ->> 'details', '')), 1000),
    nullif(p ->> 'need_by', '')::date,
    left(btrim(coalesce(p ->> 'sample_link', '')), 300));
end $$;
revoke execute on function public.portal_request_send(text, jsonb) from public;
grant execute on function public.portal_request_send(text, jsonb) to anon, authenticated;

-- Shows that it worked: this should return 2 and 3.
select (select count(*) from information_schema.tables where table_schema = 'public' and table_name in ('portal_requests', 'portal_request_links')) as tables,
       (select count(*) from pg_proc where pronamespace = 'public'::regnamespace and proname in ('portal_request_link', 'portal_request_agency', 'portal_request_send')) as functions;
