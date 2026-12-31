-- ADSYNC: a "reply by" date on an item waiting for the client. Run after approvals.sql, review_links.sql and team.sql.
-- Safe to re-run. Only adds things: one column and three functions. No existing function is changed.

alter table public.portal_approvals add column if not exists reply_by date;

-- Agency (owner or teammate): set or clear the date. Past dates and dates more than 60 days out are refused.
create or replace function public.portal_set_reply_by(p_approval uuid, p_date date default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_date is not null and (p_date < current_date - 1 or p_date > current_date + 60) then
    raise exception 'Pick a date within the next 60 days';
  end if;
  update public.portal_approvals a set reply_by = p_date
   where a.id = p_approval and a.decision is null and a.client_id in (select public.portal_agency_client_ids());
  if not found then raise exception 'You can only set a date on your own clients'' waiting items'; end if;
end $$;
revoke execute on function public.portal_set_reply_by(uuid, date) from public, anon;
grant execute on function public.portal_set_reply_by(uuid, date) to authenticated;

-- Visitor with a working review link: the date of that one item.
create or replace function public.portal_link_reply_by(p_token text)
returns date language sql stable security definer set search_path = '' as $$
  select a.reply_by from public.portal_approvals a where a.id = public.portal_link_approval(p_token)
$$;
revoke execute on function public.portal_link_reply_by(text) from public;
grant execute on function public.portal_link_reply_by(text) to anon, authenticated;

-- A new round starts without the old round's date.
create or replace function public.portal_reply_by_reset()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.decision is not null and new.decision is null then new.reply_by := null; end if;
  return new;
end $$;
create or replace trigger portal_reply_by_reset_trg before update on public.portal_approvals
  for each row execute function public.portal_reply_by_reset();

-- Shows that it worked: this should return 1 and 3.
select (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'portal_approvals' and column_name = 'reply_by') as date_field,
       (select count(*) from pg_proc where pronamespace = 'public'::regnamespace and proname in ('portal_set_reply_by', 'portal_link_reply_by', 'portal_reply_by_reset')) as functions;
