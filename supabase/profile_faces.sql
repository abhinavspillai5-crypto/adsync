-- ADSYNC: profile photos next to names. Run after team.sql and profile_photo.sql. Safe to run again.
-- Profiles stay private (own row only). This hands out one thing, the photo, and only between people who are on
-- the same client right now: the agency's owner, its teammates, and that client's own people. The page asks by the
-- ids on feedback and decisions it was already allowed to read. Someone removed from the team loses both ways.
create or replace function public.portal_faces(p_ids uuid[])
returns table (user_id uuid, photo text) language sql stable security definer set search_path = '' as $$
  with mine as (
    select public.portal_agency_client_ids() as id
    union
    select public.portal_member_client_ids()
  ), people as (
    select c.owner_id as id from public.portal_clients c where c.id in (select id from mine)
    union
    select m.user_id from public.portal_members m where m.client_id in (select id from mine)
    union
    select t.user_id from public.workspace_members t
      join public.workspaces w on w.id = t.workspace_id
      join public.portal_clients c on c.owner_id = w.owner_id
     where c.id in (select id from mine)
  )
  select p.id, p.photo from public.profiles p
   where p.id = any (p_ids) and p.id in (select id from people) and p.photo <> ''
   limit 100
$$;
revoke execute on function public.portal_faces(uuid[]) from public, anon;
grant execute on function public.portal_faces(uuid[]) to authenticated;
