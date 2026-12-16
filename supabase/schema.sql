-- ADSYNC: accounts + onboarding.
-- Run once in the Supabase dashboard → SQL Editor → New query → paste → Run.
-- Safe to run again: it only creates what is missing and replaces the policies and functions.
--
-- Every table has row-level security. A signed-in user can read and write only their own
-- profile, their own workspace and that workspace's invites. Visitors who are not signed in
-- (the anon key) can read nothing. Nothing here is sample data: the public demo dashboard
-- keeps its fictional data in the front end and never touches these tables.

-- Profiles: one row per auth user ------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '' check (char_length(full_name) <= 120),
  role        text not null default '' check (char_length(role) <= 60),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Workspaces: one per owner for release 1 ---------------------------------------------------
create table if not exists public.workspaces (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null unique default auth.uid() references auth.users (id) on delete cascade,
  name         text not null check (char_length(name) between 1 and 120),
  website      text not null default '' check (char_length(website) <= 200),
  size         text not null default '' check (char_length(size) <= 40),
  services     text[] not null default '{}' check (cardinality(services) <= 20),
  country      text check (char_length(country) <= 60),
  timezone     text check (char_length(timezone) <= 60),
  currency     text check (char_length(currency) <= 8),
  preferences  jsonb not null default '{}'::jsonb check (jsonb_typeof(preferences) = 'object' and pg_column_size(preferences) < 8192),
  launched_at  timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Invites saved during onboarding (ADSYNC does not email them yet) -----------------------
create table if not exists public.workspace_invites (
  id            uuid primary key default gen_random_uuid(),
  workspace_id  uuid not null references public.workspaces (id) on delete cascade,
  email         text not null check (char_length(email) <= 254 and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'),
  role          text not null check (char_length(role) <= 60 and role !~ '[[:cntrl:]]'),
  access        text not null default 'Member' check (access in ('Admin', 'Manager', 'Member')),
  created_at    timestamptz not null default now(),
  unique (workspace_id, email)
);
create index if not exists workspace_invites_workspace_id_idx on public.workspace_invites (workspace_id);

-- Row-level security -------------------------------------------------------------------------
alter table public.profiles          enable row level security;
alter table public.workspaces        enable row level security;
alter table public.workspace_invites enable row level security;

revoke all on public.profiles, public.workspaces, public.workspace_invites from anon;
grant select, insert, update, delete on public.profiles, public.workspaces, public.workspace_invites to authenticated;

drop policy if exists "own profile: read"   on public.profiles;
drop policy if exists "own profile: add"    on public.profiles;
drop policy if exists "own profile: change" on public.profiles;
create policy "own profile: read"   on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own profile: add"    on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "own profile: change" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "own workspace" on public.workspaces;
create policy "own workspace" on public.workspaces for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "own workspace invites" on public.workspace_invites;
create policy "own workspace invites" on public.workspace_invites for all to authenticated
  using (exists (select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = (select auth.uid())));

-- New users get a profile from their sign-up details (name + role, or Google / Apple name) --
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''), 120),
    left(coalesce(new.raw_user_meta_data ->> 'role', ''), 60)
  )
  on conflict (id) do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Launch: saves profile, workspace and invites in one transaction ---------------------------
-- security invoker: it runs as the signed-in user, so the policies above still apply.
create or replace function public.save_onboarding(profile jsonb, workspace jsonb, invites jsonb)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  uid   uuid := auth.uid();
  ws_id uuid;
begin
  if uid is null then
    raise exception 'Sign in to save your workspace.' using errcode = '42501';
  end if;
  if jsonb_typeof(coalesce(invites, '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(invites, '[]'::jsonb)) > 50 then
    raise exception 'Too many invites.' using errcode = '22023';
  end if;

  insert into public.profiles as p (id, full_name, role)
  values (uid, coalesce(profile ->> 'full_name', ''), coalesce(profile ->> 'role', ''))
  on conflict (id) do update set full_name = excluded.full_name, role = excluded.role, updated_at = now();

  insert into public.workspaces as w (owner_id, name, website, size, services, country, timezone, currency, preferences, launched_at)
  values (
    uid,
    coalesce(workspace ->> 'name', ''),
    coalesce(workspace ->> 'website', ''),
    coalesce(workspace ->> 'size', ''),
    coalesce(array(select jsonb_array_elements_text(coalesce(workspace -> 'services', '[]'::jsonb))), '{}'),
    workspace ->> 'country',
    workspace ->> 'timezone',
    workspace ->> 'currency',
    coalesce(workspace -> 'preferences', '{}'::jsonb),
    now()
  )
  on conflict (owner_id) do update set
    name = excluded.name, website = excluded.website, size = excluded.size, services = excluded.services,
    country = excluded.country, timezone = excluded.timezone, currency = excluded.currency,
    preferences = excluded.preferences, launched_at = coalesce(w.launched_at, excluded.launched_at), updated_at = now()
  returning id into ws_id;

  delete from public.workspace_invites where workspace_id = ws_id;
  insert into public.workspace_invites (workspace_id, email, role, access)
  select ws_id, lower(trim(i ->> 'email')), left(coalesce(i ->> 'role', ''), 60),
         case when i ->> 'access' in ('Admin', 'Manager', 'Member') then i ->> 'access' else 'Member' end
  from jsonb_array_elements(coalesce(invites, '[]'::jsonb)) as i
  on conflict (workspace_id, email) do nothing;

  return ws_id;
end $$;
revoke execute on function public.save_onboarding(jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.save_onboarding(jsonb, jsonb, jsonb) to authenticated;
