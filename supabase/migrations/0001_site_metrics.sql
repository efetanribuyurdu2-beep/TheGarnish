-- Garnish (the site) · counting without knowing anyone, and the errors visitors meet (roadmap 0.6)
--
-- What visitors do on the site, counted anonymously so the owner can see what works: visits and
-- the people who come back (day 1, 7, 30), worlds, the drinks opened and made, searches (and the
-- ones that find nothing), devices, languages, 0%, where visits come from; and every error a page
-- or the server meets, once a day per kind of error.
--
-- No personal data: no name, account, email, IP address, cookie or device id. A visit is a random
-- id one browser tab keeps (sessionStorage); a device only remembers the day it first came, which
-- it sends once a day ("day"), so "came back on day 7" is counted without knowing who. Rows older
-- than 13 months go.
--
--   site_events   one row per thing that happened; written only by log_site()
--   site_errors   one row per error per day, with a count
--   site_days     events per day, so a flood cannot fill the database
--   log_site()    the site's server writes here (anon key); checks every field again
--   site_stats()  the owner's numbers (/olcum), service role only
--
-- The tables are named site_* so they can live in a project that holds other things (Garnish Venue's).
-- Safe to run more than once.

create table if not exists public.site_events (
  id      bigint generated always as identity primary key,
  at      timestamptz not null default now(),
  visit   uuid not null,
  -- view: a page (page = its template, d = the drink or bottle, x = 'app' in the home-screen app, ref = where the visit came from)
  -- day: once a day per device (first = the day it first came, day = its today)
  -- travel: to world d from world x · search: q (folded), n results, x = list | menu
  -- fav, make ("Yap"), share (x = the channel), create (an Atelier signature, d = its family)
  -- zero (d = on | off), music (d = own | spotify), pdf (the printed menu)
  kind    text not null check (kind in ('view', 'day', 'travel', 'search', 'fav', 'make', 'share', 'zero', 'create', 'music', 'pdf', 'fal')),
  page    text check (page ~ '^/[]a-z0-9/[-]{0,40}$'),
  d       text check (d ~ '^[a-z0-9:_-]{1,48}$'),
  x       text check (x ~ '^[a-z0-9:_-]{1,24}$'),
  world   text check (world in ('maison', 'anatolia', 'cosmos', 'jazz', 'sakura', 'alchemist', 'tiki', 'boreal', 'riviera')),
  lang    text check (lang in ('tr', 'en')),
  zero    boolean,
  device  text check (device in ('phone', 'tablet', 'desktop')),
  browser text check (browser in ('chrome', 'safari', 'firefox', 'edge', 'samsung', 'opera', 'inapp', 'other')),
  ref     text check (ref ~ '^[a-z0-9.:-]{1,60}$'),
  q       text check (char_length(q) between 1 and 32 and q !~ '[@[:cntrl:]]'),
  n       int check (n between 0 and 999),
  first   date,
  day     date,
  check (kind <> 'day' or (first is not null and day is not null and first <= day)),
  check (kind <> 'search' or q is not null)
);
create index if not exists site_events_at on public.site_events (at);
create index if not exists site_events_visit on public.site_events (visit, at);
create index if not exists site_events_cohort on public.site_events (first, day) where kind = 'day';

create table if not exists public.site_errors (
  day      date not null default current_date,
  fp       text not null check (fp ~ '^[0-9a-f]{16}$'),
  kind     text not null check (kind in ('client', 'boundary', 'server')),
  message  text not null check (char_length(message) between 1 and 300),
  stack    text check (char_length(stack) <= 1500),
  page     text check (page ~ '^/[]a-z0-9/[-]{0,40}$'),
  world    text check (world in ('maison', 'anatolia', 'cosmos', 'jazz', 'sakura', 'alchemist', 'tiki', 'boreal', 'riviera')),
  browser  text check (browser in ('chrome', 'safari', 'firefox', 'edge', 'samsung', 'opera', 'inapp', 'other')),
  release  text check (release ~ '^[a-z0-9]{1,12}$'),
  digest   text check (digest ~ '^[A-Za-z0-9_]{1,32}$'),
  count    int not null default 1,
  first_at timestamptz not null default now(),
  last_at  timestamptz not null default now(),
  primary key (day, fp)
);

create table if not exists public.site_days (
  day    date primary key,
  events int not null default 0
);

alter table public.site_events enable row level security;
alter table public.site_errors enable row level security;
alter table public.site_days enable row level security;
-- no policies and no grants: only the functions below touch them
revoke all on public.site_events, public.site_errors, public.site_days from anon, authenticated;

-- A date from a device, or null (never an error: one bad field must not lose the batch).
create or replace function public.site_date(t text)
returns date language plpgsql immutable set search_path = public as $$
begin
  if t is null or t !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then return null; end if;
  return t::date;
exception when others then
  return null;
end $$;
revoke all on function public.site_date(text) from public, anon, authenticated;

-- The site's server sends what happened, in small batches (src/lib/metrics.ts readBatch has checked
-- it already). Bad fields become null and bad rows are dropped, never refused. At most 30 events and
-- 5 errors a call, 500 events a visit a day, 100 000 events and 300 different errors a day.
--   p = { visit, dv (device), browser, events: [{k, p, d, x, w, l, z, r, q, n, f, y}], errors: [{k, fp, m, s, p, w, v, g}] }
create or replace function public.log_site(p jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare
  v uuid;
  dv text;
  br text;
  room int;
  left_today int;
  k int;
  done int := 0;
  today date := current_date;
begin
  if jsonb_typeof(p) is distinct from 'object' then return 0; end if;
  dv := case when p->>'dv' in ('phone', 'tablet', 'desktop') then p->>'dv' end;
  br := case when p->>'browser' in ('chrome', 'safari', 'firefox', 'edge', 'samsung', 'opera', 'inapp', 'other') then p->>'browser' end;

  -- now and then, forget what is older than 13 months (errors: 3 months)
  if random() < 0.002 then
    delete from site_events where at < now() - interval '400 days';
    delete from site_errors where day < today - 90;
    delete from site_days where day < today - 400;
  end if;

  -- errors: one row per error a day, counted; past 300 a day only the ones already there count
  if jsonb_typeof(p->'errors') = 'array' then
    insert into site_errors as s (day, fp, kind, message, stack, page, world, browser, release, digest)
    select distinct on (e->>'fp')
           today, e->>'fp', e->>'k', left(e->>'m', 300), nullif(left(coalesce(e->>'s', ''), 1500), ''),
           case when e->>'p' ~ '^/[]a-z0-9/[-]{0,40}$' then e->>'p' end,
           case when e->>'w' in ('maison', 'anatolia', 'cosmos', 'jazz', 'sakura', 'alchemist', 'tiki', 'boreal', 'riviera') then e->>'w' end,
           br,
           case when e->>'v' ~ '^[a-z0-9]{1,12}$' then e->>'v' end,
           case when e->>'g' ~ '^[A-Za-z0-9_]{1,32}$' then e->>'g' end
    from (select e from jsonb_array_elements(p->'errors') with ordinality t(e, i) where i <= 5) x
    where jsonb_typeof(e) = 'object'
      and e->>'fp' ~ '^[0-9a-f]{16}$'
      and e->>'k' in ('client', 'boundary', 'server')
      and length(trim(coalesce(e->>'m', ''))) > 0
      and ((select count(*) from site_errors where day = today) < 300
           or exists (select 1 from site_errors where day = today and fp = e->>'fp'))
    on conflict (day, fp) do update set count = s.count + 1, last_at = now();
    get diagnostics k = row_count;
    done := done + k;
  end if;

  -- events belong to a visit
  begin
    v := (p->>'visit')::uuid;
  exception when others then
    v := null;
  end;
  if v is null or jsonb_typeof(p->'events') is distinct from 'array' then return done; end if;
  select 500 - count(*) into room from site_events where visit = v and at > now() - interval '1 day';
  if room <= 0 then return done; end if;
  insert into site_days (day) values (today) on conflict (day) do nothing;
  select 100000 - events into left_today from site_days where day = today;
  if left_today <= 0 then return done; end if;

  insert into site_events (visit, kind, page, d, x, world, lang, zero, device, browser, ref, q, n, first, day)
  select v, e->>'k',
         case when e->>'p' ~ '^/[]a-z0-9/[-]{0,40}$' then e->>'p' end,
         case when e->>'d' ~ '^[a-z0-9:_-]{1,48}$' then e->>'d' end,
         case when e->>'x' ~ '^[a-z0-9:_-]{1,24}$' then e->>'x' end,
         case when e->>'w' in ('maison', 'anatolia', 'cosmos', 'jazz', 'sakura', 'alchemist', 'tiki', 'boreal', 'riviera') then e->>'w' end,
         case when e->>'l' in ('tr', 'en') then e->>'l' end,
         case when jsonb_typeof(e->'z') = 'boolean' then (e->>'z')::boolean end,
         dv, br,
         case when e->>'r' ~ '^[a-z0-9.:-]{1,60}$' then e->>'r' end,
         case when e->>'k' = 'search' then lower(e->>'q') end,
         case when e->>'k' = 'search' and jsonb_typeof(e->'n') = 'number' and e->>'n' ~ '^[0-9]{1,3}$' then (e->>'n')::int end,
         case when e->>'k' = 'day' then site_date(e->>'f') end,
         case when e->>'k' = 'day' then site_date(e->>'y') end
  from (select e from jsonb_array_elements(p->'events') with ordinality t(e, i) where i <= least(30, room, left_today)) x
  where jsonb_typeof(e) = 'object'
    and e->>'k' in ('view', 'day', 'travel', 'search', 'fav', 'make', 'share', 'zero', 'create', 'music', 'pdf', 'fal')
    -- a search keeps its words only when they cannot be an address or a phone number
    and (e->>'k' <> 'search' or (char_length(e->>'q') between 1 and 32 and e->>'q' !~ '[@[:cntrl:]]' and e->>'q' !~ '([0-9][^0-9]*){5}'))
    -- the device's today within a day of ours, its first day before it and not too long ago
    and (e->>'k' <> 'day' or (
      site_date(e->>'y') between today - 1 and today + 1
      and site_date(e->>'f') between site_date(e->>'y') - 400 and site_date(e->>'y')));
  get diagnostics k = row_count;
  update site_days set events = events + k where day = today;
  return done + k;
end $$;
revoke all on function public.log_site(jsonb) from public, anon, authenticated;
grant execute on function public.log_site(jsonb) to anon, authenticated, service_role;

-- The owner's numbers for the last p_days days (Istanbul days), for /olcum. Service role only.
-- Returning visitors: of the devices that first came on a given day, how many said "here" again
-- exactly 1, 7 and 30 days later, over the p_days most recent days that can already be measured.
create or replace function public.site_stats(p_days int default 30)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  nd int := greatest(1, least(coalesce(p_days, 30), 365));
  tz text := 'Europe/Istanbul';
  today date := (now() at time zone tz)::date;
  since timestamptz := (today - (nd - 1))::timestamp at time zone tz;
  before timestamptz := (today - (2 * nd - 1))::timestamp at time zone tz;
  r jsonb;
begin
  with ev as (select * from site_events where at >= since),
       pv as (select * from site_events where at >= before and at < since),
       coh as (select first, day from site_events where kind = 'day' and first >= least(today - 31 - nd, date_trunc('week', today)::date - 49))
  select jsonb_build_object(
    'days', nd,
    'since', today - (nd - 1),
    'first', (select min(at) from site_events),
    'visits', (select count(distinct visit) from ev),
    'people', (select count(*) from ev where kind = 'day'),
    'views', (select count(*) from ev where kind = 'view'),
    'drinkViews', (select count(*) from ev where kind = 'view' and page = '/cocktails/[id]'),
    'viewers', (select count(distinct visit) from ev where kind = 'view' and page = '/cocktails/[id]'),
    'prev', jsonb_build_object(
      'visits', (select count(distinct visit) from pv),
      'people', (select count(*) from pv where kind = 'day'),
      'views', (select count(*) from pv where kind = 'view')),
    'daily', coalesce((select jsonb_agg(x order by x.day) from (
      select (at at time zone tz)::date as day, count(distinct visit) as visits,
             count(*) filter (where kind = 'day') as people, count(*) filter (where kind = 'view') as views
      from ev group by 1) x), '[]'::jsonb),
    'retention', jsonb_build_object(
      'd1', (select jsonb_build_object('back', count(*) filter (where day = first + 1), 'of', count(*) filter (where day = first))
             from coh where first between today - 1 - nd and today - 2),
      'd7', (select jsonb_build_object('back', count(*) filter (where day = first + 7), 'of', count(*) filter (where day = first))
             from coh where first between today - 7 - nd and today - 8),
      'd30', (select jsonb_build_object('back', count(*) filter (where day = first + 30), 'of', count(*) filter (where day = first))
              from coh where first between today - 30 - nd and today - 31),
      -- by the week they first came (Monday), the last eight weeks
      'cohorts', coalesce((select jsonb_agg(c order by c.week desc) from (
        select date_trunc('week', first)::date as week,
               count(*) filter (where day = first) as size,
               case when count(*) filter (where day = first and first <= today - 2) > 0 then jsonb_build_object(
                 'back', count(*) filter (where day = first + 1 and first <= today - 2),
                 'of', count(*) filter (where day = first and first <= today - 2)) end as d1,
               case when count(*) filter (where day = first and first <= today - 8) > 0 then jsonb_build_object(
                 'back', count(*) filter (where day = first + 7 and first <= today - 8),
                 'of', count(*) filter (where day = first and first <= today - 8)) end as d7,
               case when count(*) filter (where day = first and first <= today - 31) > 0 then jsonb_build_object(
                 'back', count(*) filter (where day = first + 30 and first <= today - 31),
                 'of', count(*) filter (where day = first and first <= today - 31)) end as d30
        from coh where first >= date_trunc('week', today)::date - 49
        group by 1 having count(*) filter (where day = first) > 0) c), '[]'::jsonb)),
    'worlds', coalesce((select jsonb_agg(w order by w.visits desc, w.world) from (
      select coalesce(a.world, b.world) as world, coalesce(a.visits, 0) as visits, coalesce(b.travels, 0) as travels
      from (select world, count(distinct visit) as visits from ev where kind = 'view' and world is not null group by world) a
      full join (select d as world, count(*) as travels from ev where kind = 'travel' and d is not null group by d) b on a.world = b.world) w), '[]'::jsonb),
    'pages', coalesce((select jsonb_agg(x order by x.views desc, x.page) from (
      select page, count(*) as views from ev where kind = 'view' and page is not null group by page order by 2 desc limit 24) x), '[]'::jsonb),
    'drinks', coalesce((select jsonb_agg(x order by x.views desc, x.makes desc, x.id) from (
      select d as id,
             count(*) filter (where kind = 'view') as views,
             count(*) filter (where kind = 'make') as makes,
             count(*) filter (where kind = 'fav') as favs,
             count(*) filter (where kind = 'share') as shares
      from ev
      where d is not null and d <> 'own' and (kind in ('make', 'fav', 'share') or (kind = 'view' and page = '/cocktails/[id]'))
      group by d order by 2 desc, 3 desc limit 30) x), '[]'::jsonb),
    'searches', coalesce((select jsonb_agg(x order by x.times desc, x.q) from (
      select q, count(*) as times, round(avg(n))::int as results from ev where kind = 'search' group by q order by 2 desc, 1 limit 30) x), '[]'::jsonb),
    'missed', coalesce((select jsonb_agg(x order by x.times desc, x.q) from (
      select q, count(*) as times from ev where kind = 'search' and n = 0 group by q order by 2 desc, 1 limit 30) x), '[]'::jsonb),
    'searchTotal', (select count(*) from ev where kind = 'search'),
    'devices', coalesce((select jsonb_agg(x order by x.visits desc) from (
      select device, count(distinct visit) as visits from ev where device is not null group by device) x), '[]'::jsonb),
    'langs', coalesce((select jsonb_agg(x order by x.visits desc) from (
      select lang, count(distinct visit) as visits from ev where kind = 'view' and lang is not null group by lang) x), '[]'::jsonb),
    'browsers', coalesce((select jsonb_agg(x order by x.visits desc) from (
      select browser, count(distinct visit) as visits from ev where browser is not null group by browser) x), '[]'::jsonb),
    'refs', coalesce((select jsonb_agg(x order by x.visits desc, x.ref) from (
      select ref, count(distinct visit) as visits from ev where ref is not null group by ref order by 2 desc limit 20) x), '[]'::jsonb),
    'app', (select count(distinct visit) from ev where kind = 'view' and x = 'app'),
    'zero', (select count(distinct visit) from ev where kind = 'view' and zero),
    'actions', coalesce((select jsonb_agg(x order by x.n desc) from (
      select kind, count(*) as n, count(distinct visit) as visits from ev
      where kind in ('make', 'fav', 'share', 'fal', 'create', 'music', 'pdf', 'zero', 'travel', 'search') and not (kind = 'zero' and d = 'off')
      group by kind) x), '[]'::jsonb),
    'shares', coalesce((select jsonb_agg(x order by x.n desc) from (
      select coalesce(x, 'other') as channel, count(*) as n from ev where kind = 'share' group by 1) x), '[]'::jsonb),
    'errors', coalesce((select jsonb_agg(x order by x.last desc) from (
      select fp,
             (array_agg(kind order by last_at desc))[1] as kind,
             (array_agg(message order by last_at desc))[1] as message,
             (array_agg(stack order by last_at desc))[1] as stack,
             (array_agg(page order by last_at desc))[1] as page,
             (array_agg(world order by last_at desc))[1] as world,
             (array_agg(browser order by last_at desc))[1] as browser,
             (array_agg(release order by last_at desc))[1] as release,
             (array_agg(digest order by last_at desc))[1] as digest,
             sum(count)::int as count, count(*)::int as days, max(last_at) as last
      from site_errors where day >= today - (nd - 1) group by fp order by max(last_at) desc limit 60) x), '[]'::jsonb),
    'errorTotal', (select coalesce(sum(count), 0)::int from site_errors where day >= today - (nd - 1))
  ) into r;
  return r;
end $$;
revoke all on function public.site_stats(int) from public, anon, authenticated;
grant execute on function public.site_stats(int) to service_role;

-- let the REST API see the new functions
notify pgrst, 'reload schema';
