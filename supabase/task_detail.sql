-- Task detail: description, campaign, one-after-another team steps and notes. Run after task_chains.sql.
-- Same access as tasks: only the agency that owns the project can read or write any of it. Clients never see these rows.
alter table public.portal_tasks
  add column if not exists description text not null default '' check (char_length(description) <= 1000),
  add column if not exists relay boolean not null default false,
  add column if not exists campaign_id uuid references public.portal_campaigns (id) on delete set null;

create or replace function public.portal_owned_task_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select t.id from public.portal_tasks t where t.project_id in (select public.portal_owned_project_ids())
$$;
revoke execute on function public.portal_owned_task_ids() from public, anon;
grant execute on function public.portal_owned_task_ids() to authenticated;

create table if not exists public.portal_task_steps (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.portal_tasks (id) on delete cascade,
  position int not null check (position between 1 and 200),
  person text not null check (char_length(person) between 1 and 80),
  done_at timestamptz,
  created_at timestamptz not null default now(),
  unique (task_id, position)
);
create table if not exists public.portal_task_notes (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.portal_tasks (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 300),
  author_id uuid not null default auth.uid() references auth.users (id),
  author_name text not null default '' check (char_length(author_name) <= 80),
  created_at timestamptz not null default now()
);
create index if not exists portal_task_notes_task_idx on public.portal_task_notes (task_id);

alter table public.portal_task_steps enable row level security;
alter table public.portal_task_notes enable row level security;
revoke all on public.portal_task_steps, public.portal_task_notes from anon, public;
grant select, insert, update, delete on public.portal_task_steps, public.portal_task_notes to authenticated;
drop policy if exists "steps: agency" on public.portal_task_steps;
create policy "steps: agency" on public.portal_task_steps for all to authenticated
  using (task_id in (select public.portal_owned_task_ids())) with check (task_id in (select public.portal_owned_task_ids()));
drop policy if exists "notes: agency read" on public.portal_task_notes;
drop policy if exists "notes: agency add" on public.portal_task_notes;
drop policy if exists "notes: agency remove" on public.portal_task_notes;
create policy "notes: agency read" on public.portal_task_notes for select to authenticated using (task_id in (select public.portal_owned_task_ids()));
create policy "notes: agency add" on public.portal_task_notes for insert to authenticated
  with check (task_id in (select public.portal_owned_task_ids()) and author_id = (select auth.uid()));
create policy "notes: agency remove" on public.portal_task_notes for delete to authenticated using (author_id = (select auth.uid()));

-- A step can only be finished when every earlier step is finished, and only the last finished step can be re-opened.
-- Finishing or re-opening keeps the task's own status in line.
create or replace function public.portal_task_step_check()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.done_at is not null and old.done_at is null and exists (
    select 1 from public.portal_task_steps s where s.task_id = new.task_id and s.position < new.position and s.done_at is null) then
    raise exception 'Someone before this person has not finished their step yet';
  end if;
  if new.done_at is null and old.done_at is not null and exists (
    select 1 from public.portal_task_steps s where s.task_id = new.task_id and s.position > new.position and s.done_at is not null) then
    raise exception 'A later step is already finished';
  end if;
  return new;
end $$;
drop trigger if exists portal_task_step_guard on public.portal_task_steps;
create trigger portal_task_step_guard before update on public.portal_task_steps for each row execute function public.portal_task_step_check();

create or replace function public.portal_task_step_sync()
returns trigger language plpgsql set search_path = '' as $$
declare total int; fin int;
begin
  select count(*), count(done_at) into total, fin from public.portal_task_steps where task_id = new.task_id;
  if total > 0 and fin = total then
    update public.portal_tasks set status = 'Done' where id = new.task_id and relay and status <> 'Done';
  elsif fin > 0 then
    update public.portal_tasks set status = 'In progress' where id = new.task_id and relay and status in ('To do', 'Done');
  elsif old.done_at is not null and new.done_at is null then
    update public.portal_tasks set status = 'In progress' where id = new.task_id and relay and status = 'Done';
  end if;
  return new;
end $$;
drop trigger if exists portal_task_step_after on public.portal_task_steps;
create trigger portal_task_step_after after update of done_at on public.portal_task_steps for each row execute function public.portal_task_step_sync();

-- A task handed over person by person can't be set to Done while a step is still open.
create or replace function public.portal_task_relay_check()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.relay and new.status = 'Done' and exists (select 1 from public.portal_task_steps s where s.task_id = new.id and s.done_at is null) then
    raise exception 'This task closes when everyone has finished their step';
  end if;
  return new;
end $$;
drop trigger if exists portal_task_relay on public.portal_tasks;
create trigger portal_task_relay before insert or update on public.portal_tasks for each row execute function public.portal_task_relay_check();
