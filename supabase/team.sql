-- ADSYNC: the agency's own team (designers, managers) can work on the agency's clients.
-- Run after schema.sql, portal.sql, projects.sql, proof_pins.sql, approvals.sql and approval_files.sql. Safe to re-run.
--   * The owner invites a teammate by email (onboarding's Team step, or the portal's agency tools). When that person
--     signs in with the same, confirmed email, portal_claim() links them to the workspace (workspace_members).
--   * A teammate can, for the owner's clients: see clients, projects and approvals; add items for review;
--     upload and remove files of the current version; add pins and mark them fixed; send a new version.
--   * A teammate can NOT: approve for the client, change invoices or campaigns, add or delete clients, or invite people.
--     Those stay with the owner, exactly as before.
--   No service key is involved.

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id      uuid not null references auth.users (id) on delete cascade,
  access       text not null default 'Member' check (access in ('Admin', 'Manager', 'Member')),
  role         text not null default '' check (char_length(role) <= 60),
  created_at   timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
create index if not exists workspace_members_user_idx on public.workspace_members (user_id);
alter table public.workspace_members enable row level security;
revoke all on public.workspace_members from anon, public, authenticated;
grant select, delete on public.workspace_members to authenticated;
drop policy if exists "team: read" on public.workspace_members;
create policy "team: read" on public.workspace_members for select to authenticated using (
  user_id = (select auth.uid()) or workspace_id in (select w.id from public.workspaces w where w.owner_id = (select auth.uid())));
drop policy if exists "team: owner removes" on public.workspace_members;
create policy "team: owner removes" on public.workspace_members for delete to authenticated using (
  workspace_id in (select w.id from public.workspaces w where w.owner_id = (select auth.uid())));

-- Clients of the workspaces I am a teammate of (not my own).
create or replace function public.portal_team_client_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select c.id from public.portal_clients c
  join public.workspaces w on w.owner_id = c.owner_id
  join public.workspace_members m on m.workspace_id = w.id
  where m.user_id = (select auth.uid())
$$;
-- Everything the agency side may touch: my own clients plus my team's.
create or replace function public.portal_agency_client_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select id from public.portal_clients where owner_id = (select auth.uid())
  union
  select public.portal_team_client_ids()
$$;
revoke execute on function public.portal_team_client_ids(), public.portal_agency_client_ids() from public, anon;
grant execute on function public.portal_team_client_ids(), public.portal_agency_client_ids() to authenticated;

-- Sign-in claim: client invites (as before) plus team invites, both only for a confirmed email.
create or replace function public.portal_claim()
returns integer language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); mail text; n integer;
begin
  if uid is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  select lower(u.email) into mail from auth.users u where u.id = uid and u.email_confirmed_at is not null;
  if mail is null then return 0; end if;
  insert into public.portal_members (user_id, client_id)
  select uid, i.client_id from public.portal_invites i where lower(i.email) = mail
  on conflict do nothing;
  update public.portal_invites set claimed_at = now() where lower(email) = mail and claimed_at is null;
  insert into public.workspace_members (workspace_id, user_id, access, role)
  select i.workspace_id, uid, i.access, i.role from public.workspace_invites i
  join public.workspaces w on w.id = i.workspace_id
  where lower(i.email) = mail and w.owner_id <> uid
  on conflict (workspace_id, user_id) do update set access = excluded.access, role = excluded.role;
  select count(*) into n from public.portal_members where user_id = uid;
  return n;
end $$;
revoke execute on function public.portal_claim() from public, anon;
grant execute on function public.portal_claim() to authenticated;

-- ---- What a teammate can see and do (extra policies; the owner's policies are unchanged) ----
drop policy if exists "clients: team read" on public.portal_clients;
create policy "clients: team read" on public.portal_clients for select to authenticated
  using (id in (select public.portal_team_client_ids()));
drop policy if exists "projects: team read" on public.portal_projects;
create policy "projects: team read" on public.portal_projects for select to authenticated
  using (client_id in (select public.portal_team_client_ids()));

drop policy if exists "portal_approvals: team read" on public.portal_approvals;
drop policy if exists "portal_approvals: team add" on public.portal_approvals;
drop policy if exists "portal_approvals: team change" on public.portal_approvals;
create policy "portal_approvals: team read" on public.portal_approvals for select to authenticated
  using (client_id in (select public.portal_team_client_ids()));
create policy "portal_approvals: team add" on public.portal_approvals for insert to authenticated
  with check (client_id in (select public.portal_team_client_ids()) and project_id is null);
create policy "portal_approvals: team change" on public.portal_approvals for update to authenticated
  using (client_id in (select public.portal_team_client_ids()))
  with check (client_id in (select public.portal_team_client_ids()));

drop policy if exists "approval events: read" on public.portal_approval_events;
create policy "approval events: read" on public.portal_approval_events for select to authenticated using (
  approval_id in (select a.id from public.portal_approvals a
    where a.client_id in (select public.portal_agency_client_ids()) or a.client_id in (select public.portal_member_client_ids())));

-- Pins: the team writes as "Team" and can mark pins fixed.
drop policy if exists "pins: read" on public.portal_pins;
create policy "pins: read" on public.portal_pins for select to authenticated using (
  approval_id in (select a.id from public.portal_approvals a
    where a.client_id in (select public.portal_agency_client_ids()) or a.client_id in (select public.portal_member_client_ids())));
drop policy if exists "pins: add" on public.portal_pins;
create policy "pins: add" on public.portal_pins for insert to authenticated with check (
  author_id = (select auth.uid()) and approval_id in (select a.id from public.portal_approvals a
    where a.client_id in (select public.portal_agency_client_ids()) or a.client_id in (select public.portal_member_client_ids())));
drop policy if exists "pins: agency change" on public.portal_pins;
create policy "pins: agency change" on public.portal_pins for update to authenticated
  using (approval_id in (select a.id from public.portal_approvals a where a.client_id in (select public.portal_agency_client_ids())))
  with check (approval_id in (select a.id from public.portal_approvals a where a.client_id in (select public.portal_agency_client_ids())));
create or replace function public.portal_pins_guard()
returns trigger language plpgsql set search_path = '' as $$
declare cid uuid; dec text; is_team boolean;
begin
  if tg_op = 'INSERT' then
    select a.client_id, a.decision into cid, dec from public.portal_approvals a where a.id = new.approval_id;
    is_team := cid in (select public.portal_agency_client_ids());
    new.role := case when is_team then 'Team' else 'Client' end;
    new.status := 'Open';
    if not is_team and dec is not null then raise exception 'This item has been decided, so pins are closed'; end if;
    if new.author_name = '' then
      select coalesce(nullif(p.full_name, ''), '') into new.author_name from public.profiles p where p.id = (select auth.uid());
    end if;
    return new;
  end if;
  if (new.approval_id, new.kind, new.body, new.role, new.author_id, new.author_name, new.created_at)
     is distinct from (old.approval_id, old.kind, old.body, old.role, old.author_id, old.author_name, old.created_at) then
    raise exception 'Only the status of a pin can be changed';
  end if;
  return new;
end $$;

-- Files: the team uploads, reads and removes like the owner.
drop policy if exists "approval files: read" on public.portal_approval_files;
create policy "approval files: read" on public.portal_approval_files for select to authenticated using (
  approval_id in (select a.id from public.portal_approvals a
    where a.client_id in (select public.portal_agency_client_ids()) or a.client_id in (select public.portal_member_client_ids())));
drop policy if exists "approval files: agency add" on public.portal_approval_files;
create policy "approval files: agency add" on public.portal_approval_files for insert to authenticated with check (
  approval_id in (select a.id from public.portal_approvals a where a.client_id in (select public.portal_agency_client_ids())));
drop policy if exists "approval files: agency remove" on public.portal_approval_files;
create policy "approval files: agency remove" on public.portal_approval_files for delete to authenticated using (
  approval_id in (select a.id from public.portal_approvals a
    where a.decision is null and a.version = portal_approval_files.version and a.client_id in (select public.portal_agency_client_ids())));
drop policy if exists "approval files: storage read" on storage.objects;
create policy "approval files: storage read" on storage.objects for select to authenticated using (
  bucket_id = 'approval-files' and (
    (storage.foldername(name))[1] in (select c::text from public.portal_agency_client_ids() c)
    or (storage.foldername(name))[1] in (select c::text from public.portal_member_client_ids() c)));
drop policy if exists "approval files: storage upload" on storage.objects;
create policy "approval files: storage upload" on storage.objects for insert to authenticated with check (
  bucket_id = 'approval-files'
  and (storage.foldername(name))[2] in (select a.id::text from public.portal_approvals a
        where a.decision is null and a.client_id in (select public.portal_agency_client_ids())
          and a.client_id::text = (storage.foldername(name))[1]));
drop policy if exists "approval files: storage remove" on storage.objects;
create policy "approval files: storage remove" on storage.objects for delete to authenticated using (
  bucket_id = 'approval-files' and (storage.foldername(name))[1] in (select c::text from public.portal_agency_client_ids() c)
  and not exists (select 1 from public.portal_approval_files f join public.portal_approvals a on a.id = f.approval_id
                  where f.path = objects.name and (a.decision is not null or a.version <> f.version)));

-- Decisions: only the client, never anyone on the agency side (owner or team).
create or replace function public.portal_client_decide_approval(p_id uuid, p_decision text, p_note text default '')
returns void language plpgsql security definer set search_path = '' as $$
declare a record; who text; v_note text := left(btrim(coalesce(p_note, '')), 500); open_must int;
begin
  if p_decision not in ('Approved', 'Changes requested') then raise exception 'Not a valid decision'; end if;
  v_note := regexp_replace(v_note, '[[:cntrl:]]+', ' ', 'g');
  select x.* into a from public.portal_approvals x
    where x.id = p_id and x.client_id in (select public.portal_member_client_ids())
      and x.client_id not in (select public.portal_agency_client_ids());
  if not found then raise exception 'This item is not waiting for you'; end if;
  if a.decision is not null then raise exception 'This item has already been decided'; end if;
  if a.stage <> 'Client review' then raise exception 'This item is not ready for your review yet'; end if;
  select count(*) into open_must from public.portal_pins p where p.approval_id = p_id and p.kind = 'must' and p.status = 'Open';
  if p_decision = 'Approved' and open_must > 0 then
    raise exception 'Some must-change feedback is still open, so this can''t be approved yet';
  end if;
  if p_decision = 'Changes requested' and v_note = '' and open_must = 0 then
    raise exception 'Say what needs to change';
  end if;
  select left(coalesce(nullif(p.full_name, ''), 'Client'), 120) into who from public.profiles p where p.id = (select auth.uid());
  who := coalesce(who, 'Client');
  perform set_config('app.approval_decide', '1', true);
  update public.portal_approvals
     set decision = p_decision, decided_by_name = who, decided_at = now(), decision_note = v_note
   where id = p_id;
  perform set_config('app.approval_decide', '', true);
  insert into public.portal_approval_events (approval_id, version, action, note, actor_id, actor_name, role)
    values (p_id, a.version, p_decision, v_note, (select auth.uid()), who, 'Client');
  if a.project_id is not null then
    update public.portal_projects set status = case when p_decision = 'Approved' then 'Completed' else 'Active' end
     where id = a.project_id;
  end if;
end $$;
revoke execute on function public.portal_client_decide_approval(uuid, text, text) from public, anon;
grant execute on function public.portal_client_decide_approval(uuid, text, text) to authenticated;

-- New version: the owner or a teammate.
create or replace function public.portal_agency_reopen_approval(p_id uuid, p_version text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare a record; who text; v text := nullif(btrim(coalesce(p_version, '')), '');
begin
  if v is not null and (char_length(v) > 12 or v ~ '[[:cntrl:]]') then raise exception 'Use a short version name, like v2'; end if;
  select x.* into a from public.portal_approvals x
    where x.id = p_id and x.client_id in (select public.portal_agency_client_ids());
  if not found then raise exception 'You can only reopen your own clients'' items'; end if;
  if a.decision is null then raise exception 'This item is still waiting for the client'; end if;
  select left(coalesce(nullif(p.full_name, ''), 'Agency'), 120) into who from public.profiles p where p.id = (select auth.uid());
  who := coalesce(who, 'Agency');
  perform set_config('app.approval_decide', '1', true);
  update public.portal_approvals
     set decision = null, decided_by_name = '', decided_at = null, decision_note = '',
         version = coalesce(v, version), stage = 'Client review', requested_on = current_date
   where id = p_id;
  perform set_config('app.approval_decide', '', true);
  insert into public.portal_approval_events (approval_id, version, action, note, actor_id, actor_name, role)
    values (p_id, coalesce(v, a.version), 'Reopened', '', (select auth.uid()), who, 'Team');
  if a.project_id is not null then
    update public.portal_projects set status = 'Ready for sign-off' where id = a.project_id;
  end if;
end $$;
revoke execute on function public.portal_agency_reopen_approval(uuid, text) from public, anon;
grant execute on function public.portal_agency_reopen_approval(uuid, text) to authenticated;

-- Owner's team list: each invited email, whether they have joined, and a way to remove them (invite and access).
create or replace function public.portal_team_list()
returns table (email text, role text, access text, joined boolean) language sql stable security definer set search_path = '' as $$
  select i.email, i.role, i.access,
         exists (select 1 from public.workspace_members m join auth.users u on u.id = m.user_id
                 where m.workspace_id = i.workspace_id and lower(u.email) = lower(i.email))
  from public.workspace_invites i join public.workspaces w on w.id = i.workspace_id
  where w.owner_id = (select auth.uid())
  order by i.created_at
$$;
create or replace function public.portal_team_remove(p_email text)
returns void language plpgsql security definer set search_path = '' as $$
declare ws uuid;
begin
  select w.id into ws from public.workspaces w where w.owner_id = (select auth.uid());
  if ws is null then raise exception 'Only the workspace owner can remove teammates'; end if;
  delete from public.workspace_members m using auth.users u
   where m.workspace_id = ws and u.id = m.user_id and lower(u.email) = lower(btrim(p_email));
  delete from public.workspace_invites i where i.workspace_id = ws and lower(i.email) = lower(btrim(p_email));
end $$;
-- Owner changes a teammate's role: on the invite, and on the membership once they have joined. Returns the saved role.
create or replace function public.portal_team_role(p_email text, p_role text)
returns text language plpgsql security definer set search_path = '' as $$
declare ws uuid; v text := btrim(regexp_replace(coalesce(p_role, ''), '\s+', ' ', 'g'));
begin
  select w.id into ws from public.workspaces w where w.owner_id = (select auth.uid());
  if ws is null then raise exception 'Only the workspace owner can change roles'; end if;
  if char_length(v) not between 2 and 60 then raise exception 'Write a role of 2 to 60 letters'; end if;
  update public.workspace_invites i set role = v where i.workspace_id = ws and lower(i.email) = lower(btrim(p_email));
  if not found then raise exception 'This person is no longer on your team'; end if;
  update public.workspace_members m set role = v from auth.users u
   where m.workspace_id = ws and u.id = m.user_id and lower(u.email) = lower(btrim(p_email));
  return v;
end $$;
revoke execute on function public.portal_team_role(text, text) from public, anon;
grant execute on function public.portal_team_role(text, text) to authenticated;
revoke execute on function public.portal_team_list(), public.portal_team_remove(text) from public, anon;
grant execute on function public.portal_team_list(), public.portal_team_remove(text) to authenticated;

-- A teammate sees the agency's confirmed meetings, for the schedule on their dashboard. Requests stay with the owner.
drop policy if exists "meetings: team read confirmed" on public.portal_meetings;
create policy "meetings: team read confirmed" on public.portal_meetings for select to authenticated
  using (status = 'Confirmed' and client_id in (select public.portal_team_client_ids()));
