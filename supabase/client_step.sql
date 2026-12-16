-- Client as a step. Run after task_detail.sql.
-- portal_tasks.client_step marks a task as THE CLIENT's turn (feedback or sign-off). Clients still can't read tasks:
-- they only get two narrow functions. portal_client_steps() lists the steps that are their turn right now (not done,
-- nothing earlier still open, for clients they belong to). portal_client_reply() marks one done and leaves their message
-- as a note, and refuses unless it really is their turn. Reminders are logged by the agency (nothing is sent by email).
alter table public.portal_tasks add column if not exists client_step boolean not null default false;

create table if not exists public.portal_task_reminders (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.portal_tasks (id) on delete cascade,
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now()
);
create index if not exists portal_task_reminders_task_idx on public.portal_task_reminders (task_id);
alter table public.portal_task_reminders enable row level security;
revoke all on public.portal_task_reminders from anon, public;
grant select, insert, delete on public.portal_task_reminders to authenticated;
drop policy if exists "reminders: agency read" on public.portal_task_reminders;
drop policy if exists "reminders: agency add" on public.portal_task_reminders;
create policy "reminders: agency read" on public.portal_task_reminders for select to authenticated using (task_id in (select public.portal_owned_task_ids()));
create policy "reminders: agency add" on public.portal_task_reminders for insert to authenticated
  with check (task_id in (select public.portal_owned_task_ids()) and created_by = (select auth.uid()));

create or replace function public.portal_client_steps()
returns table (id uuid, title text, due_on date, description text, client_id uuid, client_name text, project_name text, reminders bigint)
language sql stable security definer set search_path = '' as $$
  select t.id, t.title, t.due_on, t.description, c.id, c.name, p.name,
         (select count(*) from public.portal_task_reminders r where r.task_id = t.id)
  from public.portal_tasks t
  join public.portal_projects p on p.id = t.project_id
  join public.portal_clients c on c.id = p.client_id
  where t.client_step and t.status <> 'Done'
    and c.id in (select public.portal_member_client_ids())
    and (t.after_id is null or exists (select 1 from public.portal_tasks a where a.id = t.after_id and a.status = 'Done'))
  order by t.due_on nulls last, t.created_at
$$;

create or replace function public.portal_client_reply(p_task uuid, p_message text)
returns void language plpgsql security definer set search_path = '' as $$
declare msg text := left(btrim(coalesce(p_message, '')), 300); cname text;
begin
  select c.name into cname
  from public.portal_tasks t
  join public.portal_projects p on p.id = t.project_id
  join public.portal_clients c on c.id = p.client_id
  where t.id = p_task and t.client_step and t.status <> 'Done'
    and c.id in (select public.portal_member_client_ids())
    and (t.after_id is null or exists (select 1 from public.portal_tasks a where a.id = t.after_id and a.status = 'Done'));
  if cname is null then raise exception 'This step is not waiting on you'; end if;
  update public.portal_tasks set status = 'Done' where id = p_task;
  insert into public.portal_task_notes (task_id, body, author_id, author_name)
    values (p_task, case when msg = '' then 'The client replied.' else msg end, (select auth.uid()), left(cname, 80));
end $$;
revoke execute on function public.portal_client_steps(), public.portal_client_reply(uuid, text) from public, anon;
grant execute on function public.portal_client_steps(), public.portal_client_reply(uuid, text) to authenticated;
