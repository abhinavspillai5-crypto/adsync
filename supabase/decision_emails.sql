-- ADSYNC: email the agency when a client decides. Run after team.sql and review_links.sql. Safe to re-run.
--   * Every "Approved" or "Changes requested" (from the portal or a review link) emails the workspace owner and the
--     teammates who have joined, one separate email each. Anyone can switch their own alerts off.
--   * After the decision is saved, the database calls the Edge Function decision-email (supabase/functions), which sends
--     it through Resend. If email fails, or isn't set up, the decision still goes through.
--   * The Resend key lives in Edge Functions > Secrets, never in the app, the database or this file. Optional second
--     secret, ADSYNC_EMAIL_FROM: ADSYNC <alerts@yourdomain.com>   (a domain verified in Resend). Without it, Resend's test
--     sender is used, which only delivers to the Resend account's own address.
--   * The function takes no address or text from its caller: only an email id plus a one-time token that works once,
--     for 10 minutes. So nobody else can send with the key.
--   * At most 20 emails per person per day. Everything a client typed is escaped.
--   No service key is involved.

create extension if not exists pg_net;

create table if not exists public.notification_prefs (
  user_id         uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  decision_emails boolean not null default true
);
alter table public.notification_prefs enable row level security;
revoke all on public.notification_prefs from anon, public, authenticated;
grant select, insert, update on public.notification_prefs to authenticated;
drop policy if exists "own notification prefs" on public.notification_prefs;
create policy "own notification prefs" on public.notification_prefs for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- What was sent to whom. Nobody reads it directly; portal_email_status() returns only the caller's latest row.
create table if not exists public.portal_email_log (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  event_id   uuid references public.portal_approval_events (id) on delete cascade, -- null for a test email
  request_id bigint,
  status     text not null check (status in ('sending', 'sent', 'failed', 'not set up', 'daily limit')),
  detail     text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists portal_email_log_user_idx on public.portal_email_log (user_id, created_at desc);
create index if not exists portal_email_log_event_idx on public.portal_email_log (event_id);
-- The email waits here until the function collects it, then it is cleared. Only the token's hash is kept.
alter table public.portal_email_log add column if not exists payload jsonb;
alter table public.portal_email_log add column if not exists token_hash text;
alter table public.portal_email_log enable row level security;
revoke all on public.portal_email_log from anon, public, authenticated;

create or replace function public.portal_html(p_text text)
returns text language sql immutable set search_path = '' as $$
  select replace(replace(replace(replace(replace(coalesce(p_text, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), '"', '&quot;'), '''', '&#39;')
$$;

-- Queue one email to one user. Always leaves a log row saying what happened.
create or replace function public.portal_email_queue(p_user uuid, p_event uuid, p_subject text, p_lines text[])
returns void language plpgsql security definer set search_path = '' as $$
declare token text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
        link text := 'https://adsync-flax.vercel.app/#client-portal';
        lid uuid := gen_random_uuid(); mail text; req bigint; body_html text;
begin
  select u.email into mail from auth.users u where u.id = p_user and u.email_confirmed_at is not null;
  if mail is null then return; end if;
  if (select count(*) from public.portal_email_log l where l.user_id = p_user and l.request_id is not null and l.created_at > now() - interval '1 day') >= 20 then
    insert into public.portal_email_log (id, user_id, event_id, status) values (lid, p_user, p_event, 'daily limit');
    return;
  end if;
  select string_agg('<p style="margin:0 0 12px;white-space:pre-line">' || public.portal_html(x) || '</p>', '' order by n) into body_html
    from unnest(p_lines) with ordinality t(x, n) where x is not null;
  insert into public.portal_email_log (id, user_id, event_id, status, token_hash, payload) values (lid, p_user, p_event, 'sending',
    encode(sha256(convert_to(token, 'UTF8')), 'hex'),
    jsonb_build_object('to', jsonb_build_array(mail),
      'subject', left(regexp_replace(p_subject, '[[:cntrl:]]+', ' ', 'g'), 200),
      'text', array_to_string(p_lines, E'\n\n') || E'\n\nOpen ADSYNC: ' || link || E'\n\nTo stop these emails, switch off Email alerts in the client portal.',
      'html', '<div style="font:16px/1.5 Arial,sans-serif;color:#14141f;max-width:560px">' || body_html
        || '<p style="margin:20px 0"><a href="' || link || '" style="background:#14141f;color:#fff;padding:12px 20px;border-radius:24px;text-decoration:none">Open ADSYNC</a></p>'
        || '<p style="font-size:13px;color:#5b5873">To stop these emails, switch off Email alerts in the client portal.</p></div>'));
  req := net.http_post(
    url := 'https://gtxssplvjsayythzfvrk.supabase.co/functions/v1/decision-email',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := jsonb_build_object('id', lid, 'token', token),
    timeout_milliseconds := 15000);
  update public.portal_email_log l set request_id = req where l.id = lid;
end $$;

-- For the Edge Function: swap an id and its one-time token for the email. Works once, for 10 minutes.
create or replace function public.portal_email_claim(p_id uuid, p_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare mail jsonb;
begin
  select l.payload into mail from public.portal_email_log l
    where l.id = p_id and l.token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex')
      and l.created_at > now() - interval '10 minutes' for update;
  if mail is null then return null; end if;
  update public.portal_email_log l set payload = null, token_hash = null where l.id = p_id;
  return mail;
end $$;

-- After a decision is saved: tell the owner and joined teammates, except whoever made it.
create or replace function public.portal_decision_email()
returns trigger language plpgsql security definer set search_path = '' as $$
declare a record; r record; pins text;
begin
  select x.title, c.name as client, c.owner_id into a
    from public.portal_approvals x join public.portal_clients c on c.id = x.client_id where x.id = new.approval_id;
  if new.action = 'Changes requested' then
    select string_agg('- ' || p.body, E'\n' order by p.created_at) into pins from
      (select q.body, q.created_at from public.portal_pins q where q.approval_id = new.approval_id and q.kind = 'must' and q.status = 'Open' order by q.created_at limit 5) p;
  end if;
  for r in
    select u.uid from (
      select a.owner_id as uid
      union select m.user_id from public.workspace_members m join public.workspaces w on w.id = m.workspace_id where w.owner_id = a.owner_id) u
    left join public.notification_prefs n on n.user_id = u.uid
    where coalesce(n.decision_emails, true) and u.uid is distinct from new.actor_id
  loop
    perform public.portal_email_queue(r.uid, new.id,
      new.action || ': ' || a.title || ' ' || new.version || ' (' || a.client || ')',
      array[new.actor_name || case when new.action = 'Approved' then ' approved ' else ' requested changes on ' end || a.title || ' ' || new.version || ' for ' || a.client || '.',
            case when new.note <> '' then 'Note: ' || new.note end,
            case when pins is not null then E'Must change:\n' || pins end]);
  end loop;
  return null;
exception when others then
  raise warning 'decision email not queued: %', sqlerrm; -- never block the client's decision
  return null;
end $$;
drop trigger if exists portal_decision_email_trg on public.portal_approval_events;
create trigger portal_decision_email_trg after insert on public.portal_approval_events
  for each row when (new.action in ('Approved', 'Changes requested')) execute function public.portal_decision_email();

-- For the Email alerts card: my address, on or off, whether sending is set up, and how my latest email went.
create or replace function public.portal_email_status()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  update public.portal_email_log l
     set status = case when h.status_code between 200 and 299 then 'sent' when h.status_code = 503 then 'not set up' else 'failed' end,
         detail = case when h.status_code between 200 and 299 then ''
                       when h.status_code = 503 then 'No Resend key was found in Edge Functions Secrets.'
                       when h.status_code = 401 then 'The Resend key was not accepted.'
                       when h.status_code = 403 then 'Resend refused it. Without a verified domain it only delivers to the Resend account''s own address.'
                       when h.status_code = 429 then 'The Resend sending limit was reached.'
                       when h.status_code is null then 'Resend could not be reached.'
                       else 'Sending stopped with error ' || h.status_code || '.' end
    from net._http_response h where l.user_id = me and l.status = 'sending' and h.id = l.request_id;
  return jsonb_build_object(
    'email', (select u.email from auth.users u where u.id = me),
    'on', coalesce((select n.decision_emails from public.notification_prefs n where n.user_id = me), true),
    'ready', true, -- a missing key shows up as the last email's status
    'last', (select jsonb_build_object('status', l.status, 'detail', l.detail, 'at', l.created_at, 'test', l.event_id is null)
             from public.portal_email_log l where l.user_id = me order by l.created_at desc limit 1));
end $$;

-- "Send me a test email": agency side only, only ever to the caller's own address.
create or replace function public.portal_email_test()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.portal_agency_client_ids()) then raise exception 'Only the agency can send a test email'; end if;
  perform public.portal_email_queue(auth.uid(), null, 'ADSYNC test email', array['Email alerts work. You will get one like this when a client approves or requests changes.']);
end $$;

revoke execute on function public.portal_html(text), public.portal_email_claim(uuid, text), public.portal_email_queue(uuid, uuid, text, text[]),
  public.portal_decision_email(), public.portal_email_status(), public.portal_email_test() from public, anon, authenticated;
grant execute on function public.portal_email_status(), public.portal_email_test() to authenticated;
grant execute on function public.portal_email_claim(uuid, text) to anon; -- useless without a token
drop function if exists public.portal_email_secret(text); -- earlier version kept the key in Vault
