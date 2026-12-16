-- What a project has cost so far. A separate table (not a column on portal_projects) because clients can read their
-- projects; only the agency that owns the project may see or change its cost.
create table if not exists public.portal_project_costs (
  project_id uuid primary key references public.portal_projects (id) on delete cascade,
  spent_inr  numeric(14, 2) not null default 0 check (spent_inr >= 0 and spent_inr <= 100000000),
  updated_at timestamptz not null default now()
);
alter table public.portal_project_costs enable row level security;
revoke all on public.portal_project_costs from anon;
grant select, insert, update on public.portal_project_costs to authenticated;
drop policy if exists portal_costs_owner_read on public.portal_project_costs;
create policy portal_costs_owner_read on public.portal_project_costs for select to authenticated
  using (project_id in (select public.portal_owned_project_ids()));
drop policy if exists portal_costs_owner_insert on public.portal_project_costs;
create policy portal_costs_owner_insert on public.portal_project_costs for insert to authenticated
  with check (project_id in (select public.portal_owned_project_ids()));
drop policy if exists portal_costs_owner_update on public.portal_project_costs;
create policy portal_costs_owner_update on public.portal_project_costs for update to authenticated
  using (project_id in (select public.portal_owned_project_ids()))
  with check (project_id in (select public.portal_owned_project_ids()));
