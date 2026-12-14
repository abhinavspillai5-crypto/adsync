-- ADSYNC: projects and tasks for the agency's own clients. Run after portal.sql (it uses its helper functions).
-- Safe to re-run. RLS is on for both tables; anon has no access; no service key is involved.
--   portal_projects: the agency has full access to projects of its own clients; a client member can read their own.
--   portal_tasks:    internal to the agency (clients never see tasks).

create table if not exists public.portal_projects (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.portal_clients (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 160),
  status      text not null default 'Planning' check (status in ('Planning', 'Active', 'On hold', 'At risk', 'Completed')),
  starts_on   date,
  due_on      date,
  budget_inr  numeric(14, 2) not null default 0 check (budget_inr >= 0),
  note        text not null default '' check (char_length(note) <= 500),
  created_at  timestamptz not null default now()
);
create index if not exists portal_projects_client_idx on public.portal_projects (client_id);

create table if not exists public.portal_tasks (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references public.portal_projects (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 160),
  status      text not null default 'To do' check (status in ('To do', 'In progress', 'In review', 'Done')),
  assignee    text not null default '' check (char_length(assignee) <= 80),
  due_on      date,
  created_at  timestamptz not null default now()
);
create index if not exists portal_tasks_project_idx on public.portal_tasks (project_id);

create or replace function public.portal_owned_project_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select p.id from public.portal_projects p
  where p.client_id in (select c.id from public.portal_clients c where c.owner_id = (select auth.uid()))
$$;
revoke execute on function public.portal_owned_project_ids() from public, anon;
grant execute on function public.portal_owned_project_ids() to authenticated;

alter table public.portal_projects enable row level security;
alter table public.portal_tasks    enable row level security;
revoke all on public.portal_projects, public.portal_tasks from anon, public;
grant select, insert, update, delete on public.portal_projects, public.portal_tasks to authenticated;

drop policy if exists "projects: read"          on public.portal_projects;
drop policy if exists "projects: agency add"    on public.portal_projects;
drop policy if exists "projects: agency change" on public.portal_projects;
drop policy if exists "projects: agency remove" on public.portal_projects;
create policy "projects: read" on public.portal_projects for select to authenticated
  using (client_id in (select public.portal_member_client_ids()) or client_id in (select public.portal_owned_client_ids()));
create policy "projects: agency add" on public.portal_projects for insert to authenticated
  with check (client_id in (select public.portal_owned_client_ids()));
create policy "projects: agency change" on public.portal_projects for update to authenticated
  using (client_id in (select public.portal_owned_client_ids())) with check (client_id in (select public.portal_owned_client_ids()));
create policy "projects: agency remove" on public.portal_projects for delete to authenticated
  using (client_id in (select public.portal_owned_client_ids()));

drop policy if exists "tasks: agency" on public.portal_tasks;
create policy "tasks: agency" on public.portal_tasks for all to authenticated
  using (project_id in (select public.portal_owned_project_ids()))
  with check (project_id in (select public.portal_owned_project_ids()));

-- ---- Strategy (agency-only: positioning and goals per client; clients never see these rows) ----
create table if not exists public.portal_strategies (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid not null references public.portal_clients (id) on delete cascade,
  title      text not null check (char_length(title) between 1 and 160),
  pillar     text not null default '' check (char_length(pillar) <= 80),
  goal       text not null default '' check (char_length(goal) <= 300),
  status     text not null default 'Draft' check (status in ('Draft', 'In review', 'Approved')),
  progress   integer check (progress between 0 and 100),
  review_on  date,
  created_at timestamptz not null default now()
);
create index if not exists portal_strategies_client_idx on public.portal_strategies (client_id);
alter table public.portal_strategies enable row level security;
revoke all on public.portal_strategies from anon, public;
grant select, insert, update, delete on public.portal_strategies to authenticated;
drop policy if exists "strategies: agency" on public.portal_strategies;
create policy "strategies: agency" on public.portal_strategies for all to authenticated
  using (client_id in (select public.portal_owned_client_ids()))
  with check (client_id in (select public.portal_owned_client_ids()));

-- ---- Custom brand look per client (colours, pattern, mark and badge name; all validated by checks) ----
alter table public.portal_clients
  add column if not exists brand_a       text check (brand_a ~ '^#[0-9a-fA-F]{6}$'),
  add column if not exists brand_b       text check (brand_b ~ '^#[0-9a-fA-F]{6}$'),
  add column if not exists brand_pattern text check (brand_pattern in ('rain', 'dots', 'rings', 'diamonds', 'waves', 'beans')),
  add column if not exists brand_mark    text check (brand_mark in ('umbrella', 'drop', 'leaf', 'kite', 'compass', 'cup', 'star', 'bolt', 'heart', 'bag')),
  add column if not exists brand_label   text check (char_length(brand_label) <= 24);

-- ---- Project sign-off: "Ready for sign-off" status, and an approval linked to its project ----
alter table public.portal_projects drop constraint if exists portal_projects_status_check;
alter table public.portal_projects add constraint portal_projects_status_check
  check (status in ('Planning', 'Active', 'On hold', 'At risk', 'Ready for sign-off', 'Completed'));
alter table public.portal_approvals add column if not exists project_id uuid references public.portal_projects (id) on delete set null;
create index if not exists portal_approvals_project_idx on public.portal_approvals (project_id);
drop policy if exists "portal_approvals: agency add" on public.portal_approvals;
drop policy if exists "portal_approvals: agency change" on public.portal_approvals;
create policy "portal_approvals: agency add" on public.portal_approvals for insert to authenticated
  with check (client_id in (select public.portal_owned_client_ids())
    and (project_id is null or project_id in (select public.portal_owned_project_ids())));
create policy "portal_approvals: agency change" on public.portal_approvals for update to authenticated
  using (client_id in (select public.portal_owned_client_ids()))
  with check (client_id in (select public.portal_owned_client_ids())
    and (project_id is null or project_id in (select public.portal_owned_project_ids())));
