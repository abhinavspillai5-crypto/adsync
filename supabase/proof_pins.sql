-- Proof room pins on real approvals. Each pin is a "must" change (a blocker) or a "taste" note (optional).
-- The database, not the browser, decides who wrote it (agency = Team, client = Client) and that only the agency can
-- mark one fixed. A client cannot add pins once they have decided. There is no picture to pin to yet (no file
-- storage), so a pin is a typed note, not a spot on an image.
create table if not exists public.portal_pins (
  id          uuid primary key default gen_random_uuid(),
  approval_id uuid not null references public.portal_approvals (id) on delete cascade,
  kind        text not null check (kind in ('must', 'taste')),
  body        text not null check (char_length(body) between 2 and 300 and body !~ '[[:cntrl:]]'),
  status      text not null default 'Open' check (status in ('Open', 'Resolved')),
  role        text not null default 'Client' check (role in ('Client', 'Team')),
  author_id   uuid not null default auth.uid() references auth.users (id),
  author_name text not null default '' check (char_length(author_name) <= 80),
  created_at  timestamptz not null default now()
);
create index if not exists portal_pins_approval_idx on public.portal_pins (approval_id);
alter table public.portal_pins enable row level security;
revoke all on public.portal_pins from anon, public;
grant select, insert, update on public.portal_pins to authenticated;

drop policy if exists "pins: read" on public.portal_pins;
create policy "pins: read" on public.portal_pins for select to authenticated using (
  approval_id in (select a.id from public.portal_approvals a
    where a.client_id in (select public.portal_owned_client_ids()) or a.client_id in (select public.portal_member_client_ids())));
drop policy if exists "pins: add" on public.portal_pins;
create policy "pins: add" on public.portal_pins for insert to authenticated with check (
  author_id = (select auth.uid()) and approval_id in (select a.id from public.portal_approvals a
    where a.client_id in (select public.portal_owned_client_ids()) or a.client_id in (select public.portal_member_client_ids())));
drop policy if exists "pins: agency change" on public.portal_pins;
create policy "pins: agency change" on public.portal_pins for update to authenticated
  using (approval_id in (select a.id from public.portal_approvals a where a.client_id in (select public.portal_owned_client_ids())))
  with check (approval_id in (select a.id from public.portal_approvals a where a.client_id in (select public.portal_owned_client_ids())));

create or replace function public.portal_pins_guard()
returns trigger language plpgsql set search_path = '' as $$
declare cid uuid; dec text; is_owner boolean;
begin
  if tg_op = 'INSERT' then
    select a.client_id, a.decision into cid, dec from public.portal_approvals a where a.id = new.approval_id;
    is_owner := cid in (select public.portal_owned_client_ids());
    new.role := case when is_owner then 'Team' else 'Client' end;
    new.status := 'Open';
    if not is_owner and dec is not null then raise exception 'This item has been decided, so pins are closed'; end if;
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
drop trigger if exists portal_pins_guard_trg on public.portal_pins;
create trigger portal_pins_guard_trg before insert or update on public.portal_pins for each row execute function public.portal_pins_guard();
