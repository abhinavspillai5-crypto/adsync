-- Task chains. Run after projects.sql. A task may wait on another task of the SAME project (after_id).
-- The database itself enforces: same project, no loops, and a waiting task can't leave 'To do' until what it waits on is 'Done'.
-- Row-level security is unchanged ("tasks: agency"): only the agency that owns the project can read or write.
alter table public.portal_tasks add column if not exists after_id uuid references public.portal_tasks (id) on delete set null;
create index if not exists portal_tasks_after_idx on public.portal_tasks (after_id);

create or replace function public.portal_tasks_chain_check()
returns trigger language plpgsql set search_path = '' as $$
declare cur uuid; pred record; hops int := 0;
begin
  if new.after_id is not null then
    if new.after_id = new.id then raise exception 'A task cannot wait on itself'; end if;
    select project_id, status into pred from public.portal_tasks where id = new.after_id;
    if not found or pred.project_id <> new.project_id then raise exception 'A task can only wait on a task in the same project'; end if;
    cur := new.after_id;
    while cur is not null and hops < 100 loop
      if cur = new.id then raise exception 'That would make the tasks wait on each other'; end if;
      select after_id into cur from public.portal_tasks where id = cur;
      hops := hops + 1;
    end loop;
    if new.status <> 'To do' and pred.status <> 'Done' then raise exception 'This task is waiting on an earlier task that is not done yet'; end if;
  end if;
  return new;
end $$;
drop trigger if exists portal_tasks_chain on public.portal_tasks;
create trigger portal_tasks_chain before insert or update on public.portal_tasks for each row execute function public.portal_tasks_chain_check();
