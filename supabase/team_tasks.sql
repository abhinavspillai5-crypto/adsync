-- ADSYNC: tasks for teammates. Run after team.sql, task_detail.sql and client_step.sql. Safe to run again.
--   A teammate can read the tasks, steps and notes of the agencies they belong to, and add notes.
--   They can move only their own tasks, through the two functions below: nothing else about a task can be changed,
--   and the order of steps is still checked by the triggers in task_chains.sql and task_detail.sql.
--   Adding, assigning and deleting tasks stays with the owner. Clients still see no tasks.
-- Tasks name people in plain text. "Mine" means the name the owner's picker makes from my invited email
-- (anu.k@… → "Anu K"), or the name on my own profile, for names the owner typed by hand.
create or replace function public.portal_my_names()
returns setof text language sql stable security definer set search_path = '' as $$
  select n from (
    select lower(btrim(left(regexp_replace(split_part(u.email, '@', 1), '[._-]+', ' ', 'g'), 80))) n from auth.users u where u.id = (select auth.uid())
    union
    select lower(btrim(left(regexp_replace(p.full_name, '\s+', ' ', 'g'), 80))) from public.profiles p where p.id = (select auth.uid())
  ) x where n <> ''
$$;
create or replace function public.portal_team_task_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select t.id from public.portal_tasks t join public.portal_projects p on p.id = t.project_id
  where p.client_id in (select public.portal_team_client_ids())
$$;
create or replace function public.portal_my_teams()
returns table (workspace_id uuid, name text, role text) language sql stable security definer set search_path = '' as $$
  select w.id, w.name, m.role from public.workspace_members m join public.workspaces w on w.id = m.workspace_id
  where m.user_id = (select auth.uid()) order by m.created_at
$$;

create or replace function public.portal_team_task_status(p_task uuid, p_status text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from public.portal_tasks t
    where t.id = p_task and not t.client_step and t.id in (select public.portal_team_task_ids())
      -- once a task has people as steps, those count; the assignee text is only for tasks without steps
      and ((not exists (select 1 from public.portal_task_steps s where s.task_id = t.id)
            and exists (select 1 from unnest(string_to_array(t.assignee, ',')) a
                        where lower(btrim(regexp_replace(a, '\s+', ' ', 'g'))) in (select public.portal_my_names())))
        or exists (select 1 from public.portal_task_steps s
                   where s.task_id = t.id and lower(btrim(regexp_replace(s.person, '\s+', ' ', 'g'))) in (select public.portal_my_names())))
  ) then raise exception 'Only the person this task is assigned to can move it' using errcode = '42501'; end if;
  update public.portal_tasks set status = p_status where id = p_task;
end $$;
create or replace function public.portal_team_step_done(p_step uuid, p_done boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from public.portal_task_steps s
    where s.id = p_step and s.task_id in (select public.portal_team_task_ids())
      and lower(btrim(regexp_replace(s.person, '\s+', ' ', 'g'))) in (select public.portal_my_names())
  ) then raise exception 'Only the person this step belongs to can finish it' using errcode = '42501'; end if;
  update public.portal_task_steps set done_at = case when p_done then now() end where id = p_step;
end $$;
revoke execute on function public.portal_my_names(), public.portal_team_task_ids(), public.portal_my_teams(),
  public.portal_team_task_status(uuid, text), public.portal_team_step_done(uuid, boolean) from public, anon;
grant execute on function public.portal_my_names(), public.portal_team_task_ids(), public.portal_my_teams(),
  public.portal_team_task_status(uuid, text), public.portal_team_step_done(uuid, boolean) to authenticated;

drop policy if exists "tasks: team read" on public.portal_tasks;
create policy "tasks: team read" on public.portal_tasks for select to authenticated using (id in (select public.portal_team_task_ids()));
drop policy if exists "steps: team read" on public.portal_task_steps;
create policy "steps: team read" on public.portal_task_steps for select to authenticated using (task_id in (select public.portal_team_task_ids()));
drop policy if exists "notes: team read" on public.portal_task_notes;
create policy "notes: team read" on public.portal_task_notes for select to authenticated using (task_id in (select public.portal_team_task_ids()));
drop policy if exists "notes: team add" on public.portal_task_notes;
create policy "notes: team add" on public.portal_task_notes for insert to authenticated
  with check (task_id in (select public.portal_team_task_ids()) and author_id = (select auth.uid()));
