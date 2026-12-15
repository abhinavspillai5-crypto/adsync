-- Client meetings. Run after portal.sql. A client (a member of the client) may only ASK for a meeting: the insert policy
-- forces status 'Requested', requested_by 'client' and a date from today on. Only the agency that owns the client can
-- schedule, confirm, decline or delete. Nothing here uses a service key.
create table if not exists public.portal_meetings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.portal_clients(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 80),
  kind text not null default 'Video call' check (kind in ('Video call','Phone call','In person')),
  meet_on date not null,
  meet_at text not null check (meet_at in ('09:00','10:00','11:00','12:00','14:00','15:00','16:00','17:00')),
  note text not null default '' check (char_length(note) <= 300),
  status text not null default 'Requested' check (status in ('Requested','Confirmed','Declined')),
  requested_by text not null default 'client' check (requested_by in ('client','agency')),
  reply text not null default '' check (char_length(reply) <= 200),
  created_at timestamptz not null default now()
);
create index if not exists portal_meetings_client_idx on public.portal_meetings (client_id);
alter table public.portal_meetings enable row level security;

create policy "meetings: read" on public.portal_meetings for select to authenticated
  using (client_id in (select public.portal_member_client_ids()) or client_id in (select public.portal_owned_client_ids()));
create policy "meetings: client request" on public.portal_meetings for insert to authenticated
  with check (client_id in (select public.portal_member_client_ids())
    and status = 'Requested' and requested_by = 'client' and reply = '' and meet_on >= current_date);
create policy "meetings: agency add" on public.portal_meetings for insert to authenticated
  with check (client_id in (select public.portal_owned_client_ids()) and meet_on >= current_date);
create policy "meetings: agency change" on public.portal_meetings for update to authenticated
  using (client_id in (select public.portal_owned_client_ids()))
  with check (client_id in (select public.portal_owned_client_ids()));
create policy "meetings: agency remove" on public.portal_meetings for delete to authenticated
  using (client_id in (select public.portal_owned_client_ids()));
revoke all on public.portal_meetings from anon;
grant select, insert, update, delete on public.portal_meetings to authenticated;
