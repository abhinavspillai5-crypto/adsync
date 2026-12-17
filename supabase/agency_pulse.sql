-- Agency pulse: a weekly anonymous check-in. Teammates answer through one private link, no account needed.
-- Answers carry no identity and no timestamp (only the week). Nobody can read them directly, not even the owner:
-- the owner only gets group totals from portal_pulse_summary(), and a week with fewer than 3 answers shows only its count.
create table if not exists public.portal_pulse_links (
  owner_id   uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  token      text not null unique default (replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')),
  created_at timestamptz not null default now()
);
create table if not exists public.portal_pulse_answers (
  id       uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  week     date not null,
  score    smallint not null check (score between 1 and 5),
  blockers text[] not null default '{}' check (cardinality(blockers) <= 3),
  note     text not null default '' check (char_length(note) <= 200 and note !~ '[[:cntrl:]]'),
  name     text not null default '' check (char_length(name) <= 60 and name !~ '[[:cntrl:]]')
);
create index if not exists portal_pulse_answers_owner_week_idx on public.portal_pulse_answers (owner_id, week);
alter table public.portal_pulse_links enable row level security;
alter table public.portal_pulse_answers enable row level security;
revoke all on public.portal_pulse_links, public.portal_pulse_answers from anon, public, authenticated;
grant select, insert, update on public.portal_pulse_links to authenticated;
drop policy if exists "pulse link: owner read" on public.portal_pulse_links;
create policy "pulse link: owner read" on public.portal_pulse_links for select to authenticated using (owner_id = (select auth.uid()));
drop policy if exists "pulse link: owner add" on public.portal_pulse_links;
create policy "pulse link: owner add" on public.portal_pulse_links for insert to authenticated
  with check (owner_id = (select auth.uid()) and exists (select 1 from public.workspaces w where w.owner_id = (select auth.uid())));
drop policy if exists "pulse link: owner rotate" on public.portal_pulse_links;
create policy "pulse link: owner rotate" on public.portal_pulse_links for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create or replace function public.portal_pulse_submit(p_token text, p_score int, p_blockers text[], p_note text, p_name text)
returns void language plpgsql security definer set search_path = '' as $$
declare o uuid; wk date := date_trunc('week', now())::date; b text[] := coalesce(p_blockers, '{}');
begin
  select l.owner_id into o from public.portal_pulse_links l where l.token = p_token;
  if o is null then raise exception 'This link is not valid. Ask for a new one.' using errcode = '22023'; end if;
  if p_score is null or p_score not between 1 and 5 then raise exception 'Pick how your week was.' using errcode = '22023'; end if;
  if cardinality(b) > 3 or exists (select 1 from unnest(b) x where x <> all (array['Unclear brief','Waiting on the client','Waiting on a teammate','Too many meetings','Too much work','Tool problems','Interruptions'])) then
    raise exception 'Unknown blocker.' using errcode = '22023'; end if;
  if (select count(*) from public.portal_pulse_answers a where a.owner_id = o and a.week = wk) >= 250 then
    raise exception 'This week already has enough answers.' using errcode = '22023'; end if;
  insert into public.portal_pulse_answers (owner_id, week, score, blockers, note, name)
  values (o, wk, p_score::smallint, b, left(regexp_replace(coalesce(p_note, ''), '[[:cntrl:]]', ' ', 'g'), 200), left(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]]', ' ', 'g'), 60));
end $$;
revoke all on function public.portal_pulse_submit(text, int, text[], text, text) from public;
grant execute on function public.portal_pulse_submit(text, int, text[], text, text) to anon, authenticated;

create or replace function public.portal_pulse_summary()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare o uuid := (select auth.uid()); out jsonb := '[]'::jsonb; w int; wk date; n int; r jsonb;
begin
  if o is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  for w in reverse 5..0 loop
    wk := (date_trunc('week', now())::date) - (w * 7);
    select count(*) into n from public.portal_pulse_answers a where a.owner_id = o and a.week = wk;
    if n < 3 then
      r := jsonb_build_object('week', wk, 'n', n, 'hidden', true);
    else
      r := jsonb_build_object('week', wk, 'n', n, 'hidden', false,
        'avg', (select round(avg(a.score)::numeric, 1) from public.portal_pulse_answers a where a.owner_id = o and a.week = wk),
        'top', coalesce((select jsonb_agg(jsonb_build_array(t.b, t.c) order by t.c desc, t.b) from (
                 select x as b, count(*) as c from public.portal_pulse_answers a, unnest(a.blockers) x where a.owner_id = o and a.week = wk group by x) t), '[]'::jsonb),
        'notes', coalesce((select jsonb_agg(jsonb_build_object('text', a.note, 'name', a.name) order by a.id) from public.portal_pulse_answers a where a.owner_id = o and a.week = wk and a.note <> ''), '[]'::jsonb));
    end if;
    out := out || jsonb_build_array(r);
  end loop;
  return out;
end $$;
revoke all on function public.portal_pulse_summary() from public, anon;
grant execute on function public.portal_pulse_summary() to authenticated;
