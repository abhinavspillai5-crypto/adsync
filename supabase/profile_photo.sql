-- ADSYNC: profile photo. Run after schema.sql. Safe to run again.
-- A small square picture (the browser shrinks it first) kept on the person's own profile row, so the
-- "own profile" policies in schema.sql already decide who can read and change it, and it goes when the account goes.
alter table public.profiles add column if not exists photo text not null default '';
alter table public.profiles drop constraint if exists profiles_photo_check;
alter table public.profiles add constraint profiles_photo_check
  check (photo = '' or (char_length(photo) <= 80000 and photo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$'));
