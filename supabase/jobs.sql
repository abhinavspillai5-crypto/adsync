-- ADSYNC: connects a client request to the design sent for it, and to payment.
-- Run after requests.sql. Safe to re-run. Only adds things.

alter table public.portal_requests add column if not exists approval_id uuid references public.portal_approvals (id) on delete set null;
alter table public.portal_requests add column if not exists paid boolean not null default false;
grant update (paid) on public.portal_requests to authenticated; -- the owner only, by the existing policy

-- The owner or a teammate sends the design, so both may attach it. The design must belong to the request's client.
create or replace function public.portal_request_attach(p_request uuid, p_approval uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.portal_requests r set approval_id = p_approval
  from public.portal_approvals a
  where r.id = p_request and a.id = p_approval and a.client_id = r.client_id and r.status = 'Assigned'
    and r.client_id in (select public.portal_agency_client_ids());
  if not found then raise exception 'That design could not be linked to the request'; end if;
end $$;
revoke execute on function public.portal_request_attach(uuid, uuid) from public, anon;
grant execute on function public.portal_request_attach(uuid, uuid) to authenticated;

-- Shows that it worked: this should return 2 and 1.
select (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'portal_requests' and column_name in ('approval_id', 'paid')) as columns,
       (select count(*) from pg_proc where pronamespace = 'public'::regnamespace and proname = 'portal_request_attach') as functions;
