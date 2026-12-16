-- Extra work quotes (scope-creep guard). Run after portal.sql and projects.sql.
-- The agency quotes work outside the agreed scope; the client approves or declines through ONE function
-- (portal_client_decide_extra). The database enforces: quotes always start as 'Quoted', the project must belong to the
-- client, only the client can approve or decline, a decided quote is frozen (price and wording), and the agency can
-- only withdraw a quote that is still waiting. No service key is involved.
create table if not exists public.portal_extras (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.portal_clients (id) on delete cascade,
  project_id uuid not null references public.portal_projects (id) on delete cascade,
  title text not null check (char_length(title) between 2 and 80),
  detail text not null default '' check (char_length(detail) <= 300),
  hours numeric(6,1) not null check (hours between 0.5 and 200),
  rate numeric(8,0) not null check (rate between 500 and 20000),
  amount numeric generated always as (round(hours * rate)) stored,
  status text not null default 'Quoted' check (status in ('Quoted','Approved','Declined','Withdrawn')),
  task_id uuid references public.portal_tasks (id) on delete set null,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists portal_extras_client_idx on public.portal_extras (client_id);
alter table public.portal_extras enable row level security;
revoke all on public.portal_extras from anon, public;
grant select, insert, update, delete on public.portal_extras to authenticated;

drop policy if exists "extras: read" on public.portal_extras;
drop policy if exists "extras: agency add" on public.portal_extras;
drop policy if exists "extras: agency change" on public.portal_extras;
drop policy if exists "extras: agency remove" on public.portal_extras;
create policy "extras: read" on public.portal_extras for select to authenticated
  using (client_id in (select public.portal_member_client_ids()) or client_id in (select public.portal_owned_client_ids()));
create policy "extras: agency add" on public.portal_extras for insert to authenticated
  with check (client_id in (select public.portal_owned_client_ids()) and status = 'Quoted');
create policy "extras: agency change" on public.portal_extras for update to authenticated
  using (client_id in (select public.portal_owned_client_ids())) with check (client_id in (select public.portal_owned_client_ids()));
create policy "extras: agency remove" on public.portal_extras for delete to authenticated
  using (client_id in (select public.portal_owned_client_ids()) and status in ('Quoted','Withdrawn'));

create or replace function public.portal_extras_guard()
returns trigger language plpgsql set search_path = '' as $$
declare via_client boolean := coalesce(current_setting('app.extra_decide', true), '') = '1';
begin
  if not exists (select 1 from public.portal_projects p where p.id = new.project_id and p.client_id = new.client_id) then
    raise exception 'The project must belong to this client';
  end if;
  if tg_op = 'INSERT' then
    new.status := 'Quoted'; new.decided_at := null; return new;
  end if;
  if new.client_id <> old.client_id or new.project_id <> old.project_id then raise exception 'A quote cannot move to another client or project'; end if;
  if new.status <> old.status then
    if old.status <> 'Quoted' then raise exception 'This quote is already decided'; end if;
    if new.status in ('Approved','Declined') then
      if not via_client then raise exception 'Only the client can approve or decline a quote'; end if;
      new.decided_at := now();
    elsif new.status <> 'Withdrawn' then raise exception 'Not a valid status';
    end if;
  end if;
  if old.status <> 'Quoted' and (new.title <> old.title or new.detail <> old.detail or new.hours <> old.hours or new.rate <> old.rate) then
    raise exception 'A decided quote cannot be changed';
  end if;
  return new;
end $$;
drop trigger if exists portal_extras_guard on public.portal_extras;
create trigger portal_extras_guard before insert or update on public.portal_extras for each row execute function public.portal_extras_guard();

create or replace function public.portal_client_decide_extra(p_id uuid, p_decision text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_decision not in ('Approved','Declined') then raise exception 'Not a valid decision'; end if;
  if not exists (select 1 from public.portal_extras x where x.id = p_id and x.status = 'Quoted' and x.client_id in (select public.portal_member_client_ids())) then
    raise exception 'This quote is not waiting for you';
  end if;
  perform set_config('app.extra_decide', '1', true);
  update public.portal_extras set status = p_decision where id = p_id;
  perform set_config('app.extra_decide', '', true);
end $$;
revoke execute on function public.portal_client_decide_extra(uuid, text) from public, anon;
grant execute on function public.portal_client_decide_extra(uuid, text) to authenticated;
