// The site's counting in a real Postgres (PGlite, Postgres compiled to WebAssembly):
// supabase/migrations/0001_site_metrics.sql runs twice (safe to paste again), then log_site() and
// site_stats() are called as Supabase's roles would call them.
//
//   npm i --no-save @electric-sql/pglite      (once; or PGLITE_MODULE=/path/to/@electric-sql/pglite)
//   node --import ./tests/support/alias.mjs tests/e2e/metrics-db.mjs
//
// It also sends batches made by the app's own code (readBatch, errorRecord), so the two checks agree.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { errorRecord, readBatch } from "../../src/lib/metrics.ts";

const { PGlite } = await import(process.env.PGLITE_MODULE ?? "@electric-sql/pglite");
const sql = readFileSync(new URL("../../supabase/migrations/0001_site_metrics.sql", import.meta.url), "utf8");

const db = new PGlite();
let pass = 0;
const ok = (cond, what) => {
  assert.ok(cond, what);
  pass++;
  console.log("  ✓", what);
};

// Supabase's roles, and its default of letting anon and authenticated run new functions
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`);
await db.exec(sql);
await db.exec(sql);
ok(true, "the migration runs twice");

const as = async (role, q, params) => {
  await db.exec(`set role ${role}`);
  try {
    return await db.query(q, params);
  } finally {
    await db.exec("reset role");
  }
};
const refused = async (role, q, params) => {
  try {
    await as(role, q, params);
    return false;
  } catch (e) {
    return /permission denied/.test(e.message);
  }
};
const log = async (p, role = "anon") => (await as(role, "select public.log_site($1::jsonb) as n", [JSON.stringify(p)])).rows[0].n;
const one = async (q, params) => (await db.query(q, params)).rows[0];

console.log("who may do what");
for (const t of ["site_events", "site_errors", "site_days"]) {
  ok(await refused("anon", `select * from public.${t}`), `anon cannot read ${t}`);
  ok(await refused("authenticated", `insert into public.${t} default values`), `authenticated cannot write ${t}`);
}
ok(await refused("anon", "select public.site_stats(30)"), "anon cannot read the totals");
ok(await refused("authenticated", "select public.site_stats(30)"), "a signed-in user cannot read the totals");
ok(!(await refused("service_role", "select public.site_stats(30)")), "the service role reads the totals");
ok(await refused("anon", "select public.site_date('2026-01-01')"), "site_date() is internal");

const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const today = new Date().toISOString().slice(0, 10);
const daysAgo = (n) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);
const V1 = "11111111-1111-4111-8111-111111111111";

console.log("a visit, through the app's own check");
const batch = readBatch(
  JSON.stringify({
    visit: V1,
    dv: "phone",
    events: [
      { k: "day", f: today, y: today, w: "anatolia", l: "tr", z: false },
      { k: "view", p: "/", r: "instagram.com", w: "anatolia", l: "tr", z: false },
      { k: "view", p: "/cocktails/[id]", d: "negroni", w: "anatolia", l: "tr", z: false },
      { k: "make", d: "negroni", w: "anatolia", l: "tr" },
      { k: "fav", d: "negroni", w: "anatolia", l: "tr" },
      { k: "share", d: "negroni", x: "whatsapp", w: "anatolia", l: "tr" },
      { k: "search", q: "Rakı", n: 4, x: "list", w: "anatolia", l: "tr" },
      { k: "search", q: "mojito", n: 0, x: "menu", w: "anatolia", l: "tr" },
      { k: "travel", d: "sakura", x: "anatolia", w: "anatolia", l: "tr" },
      { k: "view", p: "/cocktails/[id]", d: "negroni", x: "app", w: "sakura", l: "tr", z: true },
    ],
  }),
  UA,
);
ok(batch && batch.events.length === 10 && batch.browser === "safari", "readBatch keeps ten events and finds Safari");
ok((await log(batch)) === 10, "log_site stores the ten");
let row = await one("select device, browser, ref, q from public.site_events where kind = 'search' and n = 4");
ok(row.device === "phone" && row.browser === "safari" && row.q === "raki" && row.ref === null, "a search is kept folded, with the device and browser");
row = await one("select ref from public.site_events where ref is not null");
ok(row.ref === "instagram.com", "where the visit came from: the host only");

console.log("what is cleaned or dropped");
const dirty = {
  visit: "22222222-2222-4222-8222-222222222222",
  dv: "laptop",
  browser: "netscape",
  events: [
    { k: "view", p: "/cocktails/<script>", d: "Negroni!", x: "y".repeat(40), w: "atlantis", l: "de", z: "yes", r: "https://evil.example/path?x=1" },
    { k: "search", q: "efe@example.com", n: 3 },
    { k: "search", q: "0555 123 45 67", n: 0 },
    { k: "search", q: "x".repeat(40) },
    { k: "day", f: "2026-02-31", y: today },
    { k: "day", f: daysAgo(3), y: daysAgo(5) },
    { k: "day", f: daysAgo(500), y: today },
    { k: "day", f: today, y: daysAgo(4) },
    { k: "hack" },
    "not an object",
    { k: "search", q: "kina", n: 1500 },
  ],
};
ok((await log(dirty)) === 2, "only the view (fields nulled) and the last search survive");
row = await one("select page, d, x, world, lang, zero, device, browser, ref from public.site_events where visit = '22222222-2222-4222-8222-222222222222' and kind = 'view'");
ok(Object.values(row).every((v) => v === null), "every bad field of the view became null");
row = await one("select q, n from public.site_events where visit = '22222222-2222-4222-8222-222222222222' and kind = 'search'");
ok(row.q === "kina" && row.n === null, "a result count out of range is dropped, the search kept");
ok((await log({ visit: "not-a-uuid", events: [{ k: "view", p: "/" }] })) === 0, "a visit that is not a uuid stores nothing");
ok((await log([1, 2, 3])) === 0 && (await log(null)) === 0, "a batch that is not an object stores nothing");

console.log("limits");
const flood = Array.from({ length: 40 }, () => ({ k: "view", p: "/" }));
ok((await log({ visit: "33333333-3333-4333-8333-333333333333", events: flood })) === 30, "at most 30 events a call");
let stored = 30;
for (let i = 0; i < 20 && stored < 500; i++) stored += await log({ visit: "33333333-3333-4333-8333-333333333333", events: flood });
ok(stored === 500, "at most 500 events a visit a day");
ok((await log({ visit: "33333333-3333-4333-8333-333333333333", events: flood })) === 0, "the 501st is refused");
await db.query("update public.site_days set events = 100000 where day = current_date");
ok((await log({ visit: "44444444-4444-4444-8444-444444444444", events: [{ k: "view", p: "/" }] })) === 0, "nothing more once the site has 100 000 events today");
await db.query("update public.site_days set events = 600 where day = current_date");

console.log("errors");
const e1 = errorRecord(new TypeError("Cannot read properties of undefined (reading 'parts')"), "client", { p: "/cocktails/[id]", w: "jazz", v: "abc1234" });
const viaApp = readBatch(JSON.stringify({ errors: [e1, e1, { ...e1, k: "server" }] }), UA);
ok(viaApp.errors.length === 3 && !viaApp.visit && !viaApp.events.length, "an error-only batch needs no visit");
ok((await log(viaApp)) === 2, "the same error twice in one batch is one row, a server error another");
await log(viaApp);
row = await one("select count, kind, page, world, browser, release from public.site_errors where fp = $1", [e1.fp]);
ok(row.count === 2 && row.page === "/cocktails/[id]" && row.world === "jazz" && row.browser === "safari" && row.release === "abc1234", "a repeat counts on the same row, with page, world, browser and release");
ok((await log({ errors: [{ k: "client", fp: "zz", m: "x" }, { k: "nope", fp: "0123456789abcdef", m: "x" }, { k: "client", fp: "0123456789abcdef", m: " " }] })) === 0, "malformed errors are dropped");
await db.query(`insert into public.site_errors (fp, kind, message) select lpad(to_hex(g), 16, '0'), 'client', 'filler' from generate_series(1, 300) g`);
ok((await log({ errors: [{ k: "client", fp: "fedcba9876543210", m: "a new one" }] })) === 0, "past 300 errors a day a new one is not kept");
ok((await log({ errors: [{ ...e1 }] })) === 1, "but one already there still counts");
await db.query("delete from public.site_errors where message = 'filler'");

console.log("coming back (day 1, 7, 30)");
// ten devices first came 40 days ago: 6 came back the next day, 3 on day 7, 2 on day 30
let devices = 0;
const ping = async (first, day) => {
  const visit = `55555555-5555-4555-8555-${String(++devices).padStart(12, "0")}`;
  // a device's own past days: written straight in, as log_site only takes today
  await db.query("insert into public.site_events (visit, kind, first, day, at) values ($1, 'day', $2, $3, $3::date + time '12:00')", [visit, first, day]);
};
const F = daysAgo(40);
const plus = (n) => new Date(Date.parse(F) + n * 86_400_000).toISOString().slice(0, 10);
for (let i = 0; i < 10; i++) await ping(F, F);
for (let i = 0; i < 6; i++) await ping(F, plus(1));
for (let i = 0; i < 3; i++) await ping(F, plus(7));
for (let i = 0; i < 2; i++) await ping(F, plus(30));
const stats = (await as("service_role", "select public.site_stats(30) as s")).rows[0].s;
const s45 = (await as("service_role", "select public.site_stats(45) as s")).rows[0].s;
ok(s45.retention.d1.back === 6 && s45.retention.d1.of === 10, "day 1: 6 of 10");
ok(s45.retention.d7.back === 3 && s45.retention.d7.of === 10, "day 7: 3 of 10");
ok(s45.retention.d30.back === 2 && s45.retention.d30.of === 10, "day 30: 2 of 10");
ok(stats.retention.d1.of === 0 && stats.retention.d30.of === 10, "over 30 days, day 1 looks at the last 30 measurable days (none from 40 days ago), day 30 does");
ok(s45.retention.cohorts.some((c) => c.size === 10 && c.d7?.back === 3), "the weekly table has the cohort");

console.log("the totals");
ok(stats.visits >= 3 && stats.views >= 3, "visits and page views");
ok(stats.people >= 1, "devices here today");
ok(stats.drinks[0].id === "negroni" && stats.drinks[0].views === 2 && stats.drinks[0].makes === 1 && stats.drinks[0].favs === 1 && stats.drinks[0].shares === 1, "the drink: viewed twice, made, saved, shared");
ok(stats.searches.some((x) => x.q === "raki" && x.times === 1 && x.results === 4), "searches with their results");
ok(stats.missed.length === 1 && stats.missed[0].q === "mojito", "the search that found nothing");
ok(stats.worlds.some((w) => w.world === "sakura" && w.travels === 1) && stats.worlds.some((w) => w.world === "anatolia" && w.visits === 1), "worlds: visits and travels");
ok(stats.app === 1 && stats.zero === 1, "home-screen app and 0%");
ok(stats.refs[0].ref === "instagram.com", "where visits came from");
ok(stats.shares[0].channel === "whatsapp", "share channels");
ok(stats.daily.length >= 1 && stats.daily.at(-1).visits >= 1, "a daily series");
ok(stats.errors.length === 2 && stats.errorTotal === 5, "errors grouped by fingerprint, with a total");
ok(stats.errors.every((e) => e.message && e.count >= 1), "each error with its message and count");

console.log(`\n${pass} checks passed`);
