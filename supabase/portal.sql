-- ADSYNC: client portal (real sign-in, one client sees only its own rows).
-- Additive: it creates new portal_* tables and does not touch profiles, workspaces or invites.
-- Run once in Supabase → SQL Editor, or apply as a migration. Safe to run again.
--
-- Who sees what
--   agency  = the signed-in user who owns the row (portal_clients.owner_id): full access to its own clients' rows.
--   client  = a signed-in user linked to a client in portal_members: read-only, and only that client's rows.
--   anyone else, and visitors with only the anon key: nothing.
-- A client gets linked when the agency adds their email to portal_invites and they sign in with that
-- email after confirming it (portal_claim). Clients can never write, and can never see invites or other clients.
-- No service_role key is used anywhere: every rule below is enforced by row-level security.

create table if not exists public.portal_clients (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 120),
  industry    text not null default '' check (char_length(industry) <= 80),
  brand       text not null default 'monsoon' check (char_length(brand) <= 40),
  is_sample   boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists portal_clients_owner_idx on public.portal_clients (owner_id);

create table if not exists public.portal_members (
  user_id     uuid not null references auth.users (id) on delete cascade,
  client_id   uuid not null references public.portal_clients (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, client_id)
);
create index if not exists portal_members_client_idx on public.portal_members (client_id);

create table if not exists public.portal_invites (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.portal_clients (id) on delete cascade,
  email       text not null check (char_length(email) <= 254 and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'),
  claimed_at  timestamptz,
  created_at  timestamptz not null default now(),
  unique (client_id, email)
);

create table if not exists public.portal_campaigns (
  id           uuid primary key default gen_random_uuid(),
  client_id    uuid not null references public.portal_clients (id) on delete cascade,
  name         text not null check (char_length(name) between 1 and 160),
  channel      text not null default '' check (char_length(channel) <= 60),
  status       text not null default 'Live' check (char_length(status) <= 30),
  starts_on    date,
  ends_on      date,
  spend        numeric(14, 2) not null default 0 check (spend >= 0),
  reach        bigint not null default 0 check (reach >= 0),
  clicks       bigint not null default 0 check (clicks >= 0),
  conversions  bigint not null default 0 check (conversions >= 0),
  created_at   timestamptz not null default now()
);
create index if not exists portal_campaigns_client_idx on public.portal_campaigns (client_id);

create table if not exists public.portal_approvals (
  id            uuid primary key default gen_random_uuid(),
  client_id     uuid not null references public.portal_clients (id) on delete cascade,
  title         text not null check (char_length(title) between 1 and 160),
  kind          text not null default '' check (char_length(kind) <= 60),
  version       text not null default 'v1' check (char_length(version) <= 12),
  stage         text not null default 'Client review' check (char_length(stage) <= 40),
  requested_on  date,
  note          text not null default '' check (char_length(note) <= 500),
  decision      text check (decision in ('Approved', 'Changes requested')),
  created_at    timestamptz not null default now()
);
create index if not exists portal_approvals_client_idx on public.portal_approvals (client_id);

create table if not exists public.portal_invoices (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.portal_clients (id) on delete cascade,
  number      text not null check (char_length(number) between 1 and 40),
  issued_on   date,
  due_on      date,
  amount_inr  numeric(14, 2) not null default 0 check (amount_inr >= 0),
  status      text not null default 'Due' check (status in ('Due', 'Overdue', 'Paid')),
  created_at  timestamptz not null default now()
);
create index if not exists portal_invoices_client_idx on public.portal_invoices (client_id);

-- Helpers. security definer so the policies can look at portal_members / portal_clients without
-- recursing into their own policies; they only ever answer about the signed-in user (auth.uid()).
create or replace function public.portal_member_client_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select client_id from public.portal_members where user_id = (select auth.uid())
$$;
create or replace function public.portal_owned_client_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select id from public.portal_clients where owner_id = (select auth.uid())
$$;
revoke execute on function public.portal_member_client_ids(), public.portal_owned_client_ids() from public, anon;
grant execute on function public.portal_member_client_ids(), public.portal_owned_client_ids() to authenticated;

alter table public.portal_clients   enable row level security;
alter table public.portal_members   enable row level security;
alter table public.portal_invites   enable row level security;
alter table public.portal_campaigns enable row level security;
alter table public.portal_approvals enable row level security;
alter table public.portal_invoices  enable row level security;

revoke all on public.portal_clients, public.portal_members, public.portal_invites,
              public.portal_campaigns, public.portal_approvals, public.portal_invoices from anon, public;
grant select, insert, update, delete on public.portal_clients, public.portal_invites,
              public.portal_campaigns, public.portal_approvals, public.portal_invoices to authenticated;
grant select, delete on public.portal_members to authenticated;

-- portal_clients
drop policy if exists "clients: read"          on public.portal_clients;
drop policy if exists "clients: agency add"    on public.portal_clients;
drop policy if exists "clients: agency change" on public.portal_clients;
drop policy if exists "clients: agency remove" on public.portal_clients;
create policy "clients: read" on public.portal_clients for select to authenticated
  using (owner_id = (select auth.uid()) or id in (select public.portal_member_client_ids()));
create policy "clients: agency add" on public.portal_clients for insert to authenticated
  with check (owner_id = (select auth.uid()) and exists (select 1 from public.workspaces w where w.owner_id = (select auth.uid())));
create policy "clients: agency change" on public.portal_clients for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "clients: agency remove" on public.portal_clients for delete to authenticated
  using (owner_id = (select auth.uid()));

-- portal_members: you see your own links, the agency sees (and can revoke) its clients' links. Nobody inserts directly.
drop policy if exists "members: read"   on public.portal_members;
drop policy if exists "members: revoke" on public.portal_members;
create policy "members: read" on public.portal_members for select to authenticated
  using (user_id = (select auth.uid()) or client_id in (select public.portal_owned_client_ids()));
create policy "members: revoke" on public.portal_members for delete to authenticated
  using (client_id in (select public.portal_owned_client_ids()));

-- portal_invites: agency only. Clients never see them.
drop policy if exists "invites: agency" on public.portal_invites;
create policy "invites: agency" on public.portal_invites for all to authenticated
  using (client_id in (select public.portal_owned_client_ids()))
  with check (client_id in (select public.portal_owned_client_ids()));

-- campaigns / approvals / invoices: clients read their own, the agency reads and writes its own
do $$
declare t text;
begin
  foreach t in array array['portal_campaigns', 'portal_approvals', 'portal_invoices'] loop
    execute format('drop policy if exists %I on public.%I', t || ': read', t);
    execute format('drop policy if exists %I on public.%I', t || ': agency add', t);
    execute format('drop policy if exists %I on public.%I', t || ': agency change', t);
    execute format('drop policy if exists %I on public.%I', t || ': agency remove', t);
    execute format('create policy %I on public.%I for select to authenticated using (client_id in (select public.portal_member_client_ids()) or client_id in (select public.portal_owned_client_ids()))', t || ': read', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (client_id in (select public.portal_owned_client_ids()))', t || ': agency add', t);
    execute format('create policy %I on public.%I for update to authenticated using (client_id in (select public.portal_owned_client_ids())) with check (client_id in (select public.portal_owned_client_ids()))', t || ': agency change', t);
    execute format('create policy %I on public.%I for delete to authenticated using (client_id in (select public.portal_owned_client_ids()))', t || ': agency remove', t);
  end loop;
end $$;

-- Link the signed-in user to every client that invited their (confirmed) email. Returns how many links exist now.
create or replace function public.portal_claim()
returns integer language plpgsql security definer set search_path = '' as $$
declare
  uid  uuid := auth.uid();
  mail text;
  n    integer;
begin
  if uid is null then
    raise exception 'Sign in first.' using errcode = '42501';
  end if;
  select lower(u.email) into mail from auth.users u where u.id = uid and u.email_confirmed_at is not null;
  if mail is null then
    return 0;
  end if;
  insert into public.portal_members (user_id, client_id)
  select uid, i.client_id from public.portal_invites i where lower(i.email) = mail
  on conflict do nothing;
  update public.portal_invites set claimed_at = now() where lower(email) = mail and claimed_at is null;
  select count(*) into n from public.portal_members where user_id = uid;
  return n;
end $$;
revoke execute on function public.portal_claim() from public, anon;
grant execute on function public.portal_claim() to authenticated;

-- Agency tool: add a clearly-labelled SAMPLE client with fictional rows, and invite one email to see it.
-- security invoker: it runs as you, so the policies above apply (you must have finished onboarding).
create or replace function public.portal_create_sample(p_name text, p_email text default '')
returns uuid language plpgsql security invoker set search_path = '' as $$
declare cid uuid;
begin
  if auth.uid() is null then
    raise exception 'Sign in first.' using errcode = '42501';
  end if;
  insert into public.portal_clients (name, industry, brand, is_sample)
  values (left(trim(coalesce(nullif(trim(p_name), ''), 'Sample client')), 120), 'Sample client (fictional data)', 'monsoon', true)
  returning id into cid;
  insert into public.portal_campaigns (client_id, name, channel, status, starts_on, ends_on, spend, reach, clicks, conversions) values
    (cid, 'Launch campaign', 'Instagram', 'Live', date '2026-10-10', date '2026-11-24', 74000, 412000, 9800, 612),
    (cid, 'Festive teaser', 'YouTube', 'In review', date '2026-10-15', date '2026-11-24', 51000, 268000, 4100, 205);
  insert into public.portal_approvals (client_id, title, kind, version, stage, requested_on, note) values
    (cid, 'Hero banner', 'Ad banner', 'v1', 'Client review', date '2026-10-30', 'Final crop for the feed and stories.'),
    (cid, 'Story set', 'Social post', 'v2', 'Client review', date '2026-10-29', 'Five frames with a swipe-up on the last.');
  insert into public.portal_invoices (client_id, number, issued_on, due_on, amount_inr, status) values
    (cid, 'SAMPLE-001', date '2026-11-01', date '2026-11-15', 420000, 'Due'),
    (cid, 'SAMPLE-000', date '2026-10-01', date '2026-10-15', 420000, 'Paid');
  if nullif(trim(coalesce(p_email, '')), '') is not null then
    insert into public.portal_invites (client_id, email) values (cid, lower(trim(p_email)));
  end if;
  return cid;
end $$;
revoke execute on function public.portal_create_sample(text, text) from public, anon;
grant execute on function public.portal_create_sample(text, text) to authenticated;
