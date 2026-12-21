-- ADSYNC: files on real approvals (the design, video or PDF the client is approving), and pins on the picture.
-- Run after approvals.sql. Safe to re-run.
--   * Files live in a PRIVATE storage bucket, "approval-files". Nothing is public: the app asks for a short-lived
--     signed link, and storage only gives one to the agency that owns the client or to that client's invited members.
--   * Paths are <client id>/<approval id>/<random>-<file name>. Storage rules check both ids against the caller.
--   * Only the agency uploads or removes, and only while the item is undecided; files of earlier versions stay. Each file is stamped with the
--     approval's current version by the database, so v1 files stay with v1 after "Send a new version".
--   * A pin can sit on a spot of an image (x and y in percent of its width and height). The spot can't be moved later.
--   No service key is involved.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('approval-files', 'approval-files', false, 26214400,
        array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf', 'video/mp4', 'video/webm', 'video/quicktime'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create table if not exists public.portal_approval_files (
  id          uuid primary key default gen_random_uuid(),
  approval_id uuid not null references public.portal_approvals (id) on delete cascade,
  version     text not null default '' check (char_length(version) <= 12),
  path        text not null unique check (char_length(path) between 3 and 400),
  name        text not null check (char_length(name) between 1 and 200 and name !~ '[[:cntrl:]]'),
  mime        text not null check (mime in ('image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf', 'video/mp4', 'video/webm', 'video/quicktime')),
  size_bytes  bigint not null check (size_bytes between 1 and 26214400),
  uploaded_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists portal_approval_files_approval_idx on public.portal_approval_files (approval_id, created_at);
alter table public.portal_approval_files enable row level security;
revoke all on public.portal_approval_files from anon, public, authenticated;
grant select, insert, delete on public.portal_approval_files to authenticated;

drop policy if exists "approval files: read" on public.portal_approval_files;
create policy "approval files: read" on public.portal_approval_files for select to authenticated using (
  approval_id in (select a.id from public.portal_approvals a
    where a.client_id in (select public.portal_owned_client_ids()) or a.client_id in (select public.portal_member_client_ids())));
drop policy if exists "approval files: agency add" on public.portal_approval_files;
create policy "approval files: agency add" on public.portal_approval_files for insert to authenticated with check (
  approval_id in (select a.id from public.portal_approvals a where a.client_id in (select public.portal_owned_client_ids())));
drop policy if exists "approval files: agency remove" on public.portal_approval_files;
create policy "approval files: agency remove" on public.portal_approval_files for delete to authenticated using (
  approval_id in (select a.id from public.portal_approvals a
    where a.decision is null and a.version = portal_approval_files.version and a.client_id in (select public.portal_owned_client_ids())));

-- The database stamps the version and checks the path matches the approval, so a row can't point at another client's file.
create or replace function public.portal_approval_files_guard()
returns trigger language plpgsql set search_path = '' as $$
declare a record;
begin
  select x.id, x.client_id, x.version, x.decision into a from public.portal_approvals x where x.id = new.approval_id;
  if not found then raise exception 'Approval not found'; end if;
  if a.decision is not null then raise exception 'This version has been decided. Send a new version first, then upload its file'; end if;
  if split_part(new.path, '/', 1) <> a.client_id::text or split_part(new.path, '/', 2) <> a.id::text
     or split_part(new.path, '/', 3) = '' or split_part(new.path, '/', 4) <> '' then
    raise exception 'File path does not match this approval';
  end if;
  new.version := a.version;
  new.uploaded_by := (select auth.uid());
  new.created_at := now();
  return new;
end $$;
drop trigger if exists portal_approval_files_guard_trg on public.portal_approval_files;
create trigger portal_approval_files_guard_trg before insert on public.portal_approval_files
  for each row execute function public.portal_approval_files_guard();

-- Storage rules for the bucket. Folder 1 = client id, folder 2 = approval id.
drop policy if exists "approval files: storage read" on storage.objects;
create policy "approval files: storage read" on storage.objects for select to authenticated using (
  bucket_id = 'approval-files' and (
    (storage.foldername(name))[1] in (select c::text from public.portal_owned_client_ids() c)
    or (storage.foldername(name))[1] in (select c::text from public.portal_member_client_ids() c)));
drop policy if exists "approval files: storage upload" on storage.objects;
create policy "approval files: storage upload" on storage.objects for insert to authenticated with check (
  bucket_id = 'approval-files'
  and (storage.foldername(name))[2] in (select a.id::text from public.portal_approvals a
        where a.decision is null and a.client_id in (select public.portal_owned_client_ids())
          and a.client_id::text = (storage.foldername(name))[1]));
drop policy if exists "approval files: storage remove" on storage.objects;
-- Removable only while its row is gone or still the undecided current version (earlier versions are the record).
create policy "approval files: storage remove" on storage.objects for delete to authenticated using (
  bucket_id = 'approval-files' and (storage.foldername(name))[1] in (select c::text from public.portal_owned_client_ids() c)
  and not exists (select 1 from public.portal_approval_files f join public.portal_approvals a on a.id = f.approval_id
                  where f.path = objects.name and (a.decision is not null or a.version <> f.version)));

-- Pins on a spot of an image.
alter table public.portal_pins
  add column if not exists file_id uuid references public.portal_approval_files (id) on delete set null,
  add column if not exists x numeric(5, 2) check (x between 0 and 100),
  add column if not exists y numeric(5, 2) check (y between 0 and 100);

create or replace function public.portal_pins_spot_guard()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if (new.x is null) <> (new.y is null) then raise exception 'A spot needs both x and y'; end if;
    if new.file_id is not null then
      if new.x is null then raise exception 'Pick a spot on the picture'; end if;
      if not exists (select 1 from public.portal_approval_files f where f.id = new.file_id and f.approval_id = new.approval_id and f.mime like 'image/%') then
        raise exception 'That picture is not part of this item';
      end if;
    elsif new.x is not null then
      raise exception 'A spot must be on a picture';
    end if;
    return new;
  end if;
  -- on delete set null of the file is allowed; moving a spot is not.
  if (new.x, new.y) is distinct from (old.x, old.y) or (new.file_id is distinct from old.file_id and new.file_id is not null) then
    raise exception 'A pin''s spot can''t be moved';
  end if;
  return new;
end $$;
drop trigger if exists portal_pins_spot_trg on public.portal_pins;
create trigger portal_pins_spot_trg before insert or update on public.portal_pins
  for each row execute function public.portal_pins_spot_guard();
