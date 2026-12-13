// Counting without knowing anyone (roadmap 0.6): the shared rules (src/lib/metrics.ts), the browser's
// side in a fake browser (src/lib/count.ts), the boot script that keeps early errors, and the lists the
// database checks against (supabase/migrations/0001_site_metrics.sql).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import {
  BROWSERS,
  KINDS,
  WORLD_IDS,
  browserOf,
  cleanQuery,
  daysBetween,
  deviceOf,
  errorRecord,
  fingerprint,
  framesOf,
  ignorable,
  isBot,
  isDay,
  localDay,
  pageOf,
  readBatch,
  refOf,
  routeTemplate,
  scrub,
  UNCOUNTED,
} from "../src/lib/metrics.ts";
import { WORLDS } from "../src/data/worlds.ts";
import { COCKTAILS } from "../src/data/cocktails.ts";
import { INGREDIENTS } from "../src/data/ingredients.ts";

const SQL = readFileSync(new URL("../supabase/migrations/0001_site_metrics.sql", import.meta.url), "utf8");
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const V = "0f6c1d4e-8a2b-4c3d-9e8f-123456789abc";

test("a page counts as its template, with the drink or bottle it shows", () => {
  assert.deepEqual(pageOf("/"), { page: "/" });
  assert.deepEqual(pageOf("/cocktails"), { page: "/cocktails" });
  assert.deepEqual(pageOf("/cocktails?q=raki#all"), { page: "/cocktails" });
  assert.deepEqual(pageOf("/cocktails/negroni"), { page: "/cocktails/[id]", d: "negroni" });
  assert.deepEqual(pageOf("/cellar/gin"), { page: "/cellar/[id]", d: "gin" });
  assert.deepEqual(pageOf("/cocktails/NOT_AN_ID"), { page: "/cocktails/[id]" });
  // a shared link's code is never kept: the site drink it names, or "own" for a visitor's creation (it carries their name)
  assert.deepEqual(pageOf("/r/negroni.jazz.en"), { page: "/r/[code]", d: "negroni" });
  assert.deepEqual(pageOf("/r/~eyJuIjoiTXkgRHJpbmsiLCJieSI6IkVmZSJ9"), { page: "/r/[code]", d: "own" });
  assert.deepEqual(pageOf("/r/%7EeyJu"), { page: "/r/[code]", d: "own" });
  assert.deepEqual(pageOf("/kart/geri-sayim.jazz.tr?ad=Efe"), { page: "/kart/[code]", d: "geri-sayim" });
  assert.deepEqual(pageOf("/takvim"), { page: "/takvim" });
  assert.deepEqual(pageOf("/nowhere"), { page: "/other" });
  assert.deepEqual(pageOf("/cocktails/negroni/extra"), { page: "/other" });
  assert.deepEqual(pageOf("/worlds/x"), { page: "/other" });
  // every drink and bottle id fits the rule
  for (const c of COCKTAILS) assert.equal(pageOf(`/cocktails/${c.id}`).d, c.id);
  for (const i of INGREDIENTS) assert.equal(pageOf(`/cellar/${i.id}`).d, i.id);
  assert.ok(UNCOUNTED("/olcum") && !UNCOUNTED("/olcumx") && !UNCOUNTED("/"));
});

test("a search is kept folded and short, and never when it could be an address or a phone number", () => {
  assert.equal(cleanQuery("  Kına  Gecesi "), "kina gecesi");
  assert.equal(cleanQuery("Bee's Knees"), "bees knees");
  assert.equal(cleanQuery("ネグローニ"), "ネクローニ", "folded as the search folds it (voicing marks go)");
  assert.equal(cleanQuery("x".repeat(50)).length, 32);
  assert.equal(cleanQuery("efe@example.com"), null);
  assert.equal(cleanQuery("0555 123 45 67"), null);
  assert.equal(cleanQuery("1920s"), "1920s");
  assert.equal(cleanQuery("?!"), null);
});

test("where a visit came from: a host or a campaign, never a path", () => {
  assert.equal(refOf("https://www.instagram.com/p/abc?igsh=1", "", "garnish.app"), "instagram.com");
  assert.equal(refOf("https://garnish.app/cocktails", "", "garnish.app"), undefined);
  assert.equal(refOf("https://www.garnish.app/x", "", "garnish.app"), undefined);
  assert.equal(refOf("", "?utm_source=Instagram%20Story", "garnish.app"), "utm:instagram-story");
  assert.equal(refOf("", "", "garnish.app"), undefined);
  assert.equal(refOf("not a url", "", "garnish.app"), undefined);
});

test("device and browser, coarse on purpose; robots are not visitors", () => {
  assert.equal(deviceOf(390, true), "phone");
  assert.equal(deviceOf(820, true), "tablet");
  assert.equal(deviceOf(820, false), "desktop");
  assert.equal(deviceOf(1440, true), "desktop");
  const ua = {
    safari: IPHONE,
    chrome: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
    samsung: "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36",
    firefox: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14.6; rv:133.0) Gecko/20100101 Firefox/133.0",
    edge: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
    inapp: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0",
    opera: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 OPR/116.0.0.0",
  };
  for (const [want, u] of Object.entries(ua)) assert.equal(browserOf(u), want, want);
  assert.equal(browserOf("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148"), "safari", "a home-screen app");
  assert.equal(browserOf("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1"), "chrome");
  assert.equal(browserOf("Something/1.0"), "other");
  for (const u of ["", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36", "curl/8.5.0", "facebookexternalhit/1.1", "python-requests/2.32"])
    assert.ok(isBot(u), u);
  assert.ok(!isBot(IPHONE) && !isBot(ua.chrome));
});

test("days: local calendar day, differences, real dates only", () => {
  assert.equal(localDay(new Date(2026, 11, 9, 23, 59)), "2026-12-09");
  assert.equal(daysBetween("2026-12-01", "2026-12-08"), 7);
  assert.equal(daysBetween("2026-12-31", "2027-01-01"), 1);
  assert.ok(isDay("2026-02-28") && !isDay("2026-02-31") && !isDay("2026-2-1") && !isDay(20261201));
});

test("errors are cut down to what is safe to keep, and noise is dropped", () => {
  const m = scrub("Failed at https://garnish.app/cocktails?q=raki#all for efe@example.com, order 12345678, /r/~eyJieSI6IkVmZSJ9 and /bar?x=1", 300);
  assert.ok(!m.includes("raki") && !m.includes("#all") && !m.includes("efe@") && !m.includes("12345678") && !m.includes("eyJ") && !m.includes("x=1"), m);
  assert.ok(m.includes("garnish.app/cocktails") && m.includes("/r/…") && m.includes("/bar"), m);
  const stack = "TypeError: boom\n    at Detail (https://garnish.app/_next/static/chunks/abc.js?dpl=dpl_123:1:123456)\n    at x (https://garnish.app/_next/static/chunks/def.js:2:5)";
  const frames = framesOf(stack);
  assert.equal(frames.split("\n").length, 2, "the repeated message is not a frame");
  const s = scrub(frames, 1500, true);
  assert.ok(s.includes("chunks/abc.js:1:123456") && !s.includes("dpl_123"), s);
  assert.ok(ignorable("Script error.") && ignorable("ResizeObserver loop completed with undelivered notifications.") && ignorable("x", "at y (chrome-extension://abc/x.js:1:1)") && ignorable("AbortError: The user aborted a request.") && ignorable("NEXT_NOT_FOUND"));
  assert.ok(!ignorable("TypeError: x is undefined"));
  assert.equal(scrub("x".repeat(400), 300).length, 300);
});

test("one fingerprint per error and place: React's error codes stay apart, ids do not split it", () => {
  const a = fingerprint("client", "Minified React error #418; visit react.dev/errors/418", "at a (x.js:1:2)");
  const b = fingerprint("client", "Minified React error #423; visit react.dev/errors/423", "at a (x.js:1:2)");
  assert.notEqual(a, b);
  assert.match(a, /^[0-9a-f]{16}$/);
  assert.equal(fingerprint("client", "no drink 12345", "at a (x.js:1:2)"), fingerprint("client", "no drink 67890", "at a (x.js:1:2)"));
  assert.notEqual(fingerprint("client", "boom", "at a (x.js:1:2)"), fingerprint("server", "boom", "at a (x.js:1:2)"));
  assert.notEqual(fingerprint("client", "boom", "at a (x.js:1:2)"), fingerprint("client", "boom", "at b (y.js:9:9)"));
});

test("whatever was thrown becomes a record, or nothing", () => {
  const r = errorRecord(new TypeError("Cannot read properties of undefined (reading 'parts')"), "client", { p: "/cocktails/[id]", w: "jazz", v: "abc1234", g: "123" });
  assert.equal(r.m, "TypeError: Cannot read properties of undefined (reading 'parts')");
  assert.equal(r.k, "client");
  assert.deepEqual([r.p, r.w, r.v, r.g], ["/cocktails/[id]", "jazz", "abc1234", "123"]);
  assert.equal(r.fp, fingerprint("client", r.m, r.s ?? ""));
  assert.equal(errorRecord(new Error("plain"), "client").m, "plain");
  assert.equal(errorRecord("a string", "boundary").m, "a string");
  assert.equal(errorRecord({ message: "an object" }, "client").m, "an object");
  assert.equal(errorRecord(new Error("x"), "client", { g: "bad digest!" }).g, undefined);
  assert.equal(errorRecord("Script error.", "client"), null);
  assert.equal(routeTemplate("/app/cocktails/[id]/page"), "/cocktails/[id]");
  assert.equal(routeTemplate("/cocktails/[id]"), "/cocktails/[id]");
  assert.equal(routeTemplate("/app/page"), "/");
  assert.equal(routeTemplate("/api/card/route"), "/api/card");
  assert.equal(routeTemplate("/app/(group)/x/page"), "/other");
});

test("the endpoint's check: robots, malformed batches and bad fields go; limits hold", () => {
  const now = new Date("2026-12-11T10:00:00Z");
  const ok = (body, ua = IPHONE) => readBatch(JSON.stringify(body), ua, now);
  assert.equal(ok({ visit: V, events: [{ k: "view", p: "/" }] }, "Googlebot/2.1"), null);
  assert.equal(readBatch("{not json", IPHONE, now), null);
  assert.equal(readBatch("x".repeat(16_001), IPHONE, now), null);
  assert.equal(ok({ visit: V, events: [] }), null);

  const b = ok({
    visit: V.toUpperCase(),
    dv: "phone",
    events: [
      { k: "view", p: "/cocktails/[id]", d: "negroni", w: "jazz", l: "en", z: true, r: "instagram.com", junk: "dropped" },
      { k: "view", p: "<script>", d: "UPPER", w: "atlantis", l: "de", z: "yes", r: "https://x.com/a?b" },
      { k: "search", q: "Rakı", n: 4, x: "list" },
      { k: "search", q: "a@b.co" },
      { k: "search", q: "kina", n: 5000 },
      { k: "day", f: "2026-12-01", y: "2026-12-11" },
      { k: "day", f: "2026-12-11", y: "2026-12-13" },
      { k: "day", f: "2026-12-12", y: "2026-12-11" },
      { k: "day", f: "2025-01-01", y: "2026-12-11" },
      { k: "hack" },
      null,
    ],
  });
  assert.equal(b.visit, V, "visit ids are kept in lower case");
  assert.equal(b.browser, "safari");
  assert.equal(b.dv, "phone");
  assert.deepEqual(b.events, [
    { k: "view", p: "/cocktails/[id]", d: "negroni", w: "jazz", l: "en", z: true, r: "instagram.com" },
    { k: "view" },
    { k: "search", x: "list", q: "raki", n: 4 },
    { k: "search", q: "kina" },
    { k: "day", f: "2026-12-01", y: "2026-12-11" },
  ]);

  // errors need no visit; the browser's fingerprint is not trusted
  const e = errorRecord(new Error("boom"), "client", { p: "/" });
  const onlyErrors = ok({ errors: [{ ...e, fp: "0000000000000000" }, { k: "client", m: "Script error." }, { k: "nope", m: "x" }] });
  assert.equal(onlyErrors.visit, undefined);
  assert.equal(onlyErrors.events.length, 0);
  assert.equal(onlyErrors.errors.length, 1);
  assert.equal(onlyErrors.errors[0].fp, e.fp);
  // events without a visit are dropped, errors in the same batch kept
  assert.equal(ok({ visit: "nope", events: [{ k: "view" }], errors: [e] }).events.length, 0);

  const many = ok({ visit: V, events: Array.from({ length: 50 }, () => ({ k: "view", p: "/" })), errors: Array.from({ length: 9 }, (_, i) => ({ k: "client", m: `e${i}` })) });
  assert.equal(many.events.length, 30);
  assert.equal(many.errors.length, 5);
});

test("the database checks against the same lists as the code", () => {
  const inList = (re) => [...SQL.match(re)[1].matchAll(/'([a-z]+)'/g)].map((m) => m[1]);
  assert.deepEqual(inList(/kind\s+text not null check \(kind in \(([^)]*)\)\)/), [...KINDS]);
  assert.deepEqual(inList(/world\s+text check \(world in \(([^)]*)\)\)/), [...WORLD_IDS]);
  assert.deepEqual(inList(/browser text check \(browser in \(([^)]*)\)\)/), [...BROWSERS]);
  assert.deepEqual([...WORLD_IDS].sort(), WORLDS.map((w) => w.id).sort(), "every world is counted");
});

/* ───────── the browser's side, in a fake browser ───────── */

let fresh = 0;
async function browser({ webdriver = false, dnt, gpc, local = {}, session = {}, path = "/" } = {}) {
  const store = (init) => {
    const m = new Map(Object.entries(init));
    return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), map: m };
  };
  const sent = [];
  const env = {
    localStorage: store(local),
    sessionStorage: store(session),
    navigator: { webdriver, doNotTrack: dnt, globalPrivacyControl: gpc, onLine: true, sendBeacon: (_u, blob) => (sent.push(blob), true) },
    location: { pathname: path, search: "", hostname: "garnish.test" },
    document: { referrer: "https://www.instagram.com/p/x", visibilityState: "visible", addEventListener() {} },
    screen: { width: 390, height: 844 },
    matchMedia: (q) => ({ matches: q.includes("coarse") }),
    addEventListener() {},
  };
  for (const [k, v] of Object.entries(env)) Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
  Object.defineProperty(globalThis, "window", { value: globalThis, configurable: true, writable: true });
  delete globalThis.__gErr;
  delete globalThis.__garnishCount;
  const mod = await import(`../src/lib/count.ts?fresh=${++fresh}`);
  const bodies = async () => Promise.all(sent.map(async (b) => JSON.parse(await b.text())));
  return { mod, env, bodies };
}

test("a visit: the day once, each page with its world, a beacon with no one in it", async () => {
  const { mod, env, bodies } = await browser();
  mod.startCounting();
  mod.setContext({ world: "jazz", lang: "en", zero: false });
  mod.countView("/cocktails/negroni");
  mod.countView("/");
  mod.count("make", { d: "negroni" });
  mod.flush();
  const [b] = await bodies();
  const today = localDay(new Date());
  assert.match(b.visit, /^[0-9a-f-]{36}$/);
  assert.equal(b.dv, "phone");
  assert.deepEqual(
    b.events.map((e) => e.k),
    ["day", "view", "view", "make"],
    "the day is said once",
  );
  assert.deepEqual(b.events[0], { k: "day", f: today, y: today, w: "jazz", l: "en", z: false });
  assert.deepEqual(b.events[1], { k: "view", p: "/cocktails/[id]", d: "negroni", r: "instagram.com", w: "jazz", l: "en", z: false });
  assert.equal(b.events[2].r, undefined, "where the visit came from, on its first page only");
  assert.equal(env.localStorage.getItem("garnish:first"), today);
  assert.equal(env.sessionStorage.getItem("garnish:visit"), b.visit);
  assert.deepEqual(Object.keys(b).sort(), ["dv", "events", "visit"], "nothing else leaves the device");
  // the owner's own page is not counted
  env.location.pathname = "/olcum";
  mod.countView("/olcum");
  mod.count("fav", { d: "negroni" });
  mod.flush();
  assert.equal((await bodies()).length, 1);
});

test("a device that comes back keeps its first day, and says it is here once a day", async () => {
  const { mod, bodies } = await browser({ local: { "garnish:first": "2026-11-01", "garnish:seen": "2026-11-02" } });
  mod.startCounting();
  mod.countView("/");
  mod.flush();
  const [b] = await bodies();
  assert.equal(b.events[0].k, "day");
  assert.equal(b.events[0].f, "2026-11-01");
});

test("'do not count this device': nothing at all leaves it, and its first day is forgotten", async () => {
  const { mod, env, bodies } = await browser({ local: { "garnish:first": "2026-11-01" } });
  mod.startCounting();
  mod.setCounting(false);
  assert.equal(mod.countingOn(), false);
  assert.equal(env.localStorage.getItem("garnish:first"), null);
  mod.countView("/");
  mod.reportError(new Error("boom"));
  mod.flush();
  assert.equal((await bodies()).length, 0);
  mod.setCounting(true);
  mod.countView("/");
  mod.flush();
  assert.equal((await bodies()).length, 1, "and counts again when asked");
});

test("a browser that asks not to be tracked sends errors only; an automated one nothing", async () => {
  {
    const { mod, bodies } = await browser({ dnt: "1" });
    mod.startCounting();
    mod.countView("/");
    mod.count("fav", { d: "negroni" });
    const boom = new TypeError("boom");
    mod.reportError(boom);
    mod.reportError(boom);
    mod.flush();
    const all = await bodies();
    assert.equal(all.length, 1);
    assert.equal(all[0].visit, undefined);
    assert.equal(all[0].events, undefined);
    assert.equal(all[0].errors.length, 1, "the same error once per tab");
  }
  {
    const { mod, bodies } = await browser({ gpc: true });
    mod.startCounting();
    mod.countView("/");
    mod.flush();
    assert.equal((await bodies()).length, 0);
  }
  {
    const { mod, bodies } = await browser({ webdriver: true });
    mod.startCounting();
    mod.countView("/");
    mod.reportError(new Error("boom"));
    mod.flush();
    assert.equal((await bodies()).length, 0);
  }
  {
    const { mod, bodies } = await browser({ webdriver: true });
    globalThis.__garnishCount = true; // the end-to-end tests
    mod.startCounting();
    mod.countView("/");
    mod.flush();
    assert.equal((await bodies()).length, 1);
  }
});

test("errors thrown before the page wakes up wait for it (the boot script)", async () => {
  const handlers = {};
  const ctx = { addEventListener: (t, f) => (handlers[t] = f) };
  ctx.window = ctx;
  const { ERROR_BOOT } = await import("../src/lib/count.ts");
  vm.runInNewContext(ERROR_BOOT, ctx);
  handlers.error({ error: new Error("early") });
  handlers.unhandledrejection({ reason: "rejected" });
  handlers.error({ message: "message only" });
  assert.equal(ctx.__gErr.length, 3);

  const { mod, bodies } = await browser();
  globalThis.__gErr = [new Error("hydration went wrong"), "ResizeObserver loop limit exceeded"];
  mod.startCounting();
  mod.flush();
  const [b] = await bodies();
  assert.deepEqual(
    b.errors.map((e) => e.m),
    ["hydration went wrong"],
    "the early error is sent, the noise is not",
  );
  // from now on the boot script's listeners hand errors straight over
  globalThis.__gErr.push(new Error("later"));
  mod.flush();
  assert.equal((await bodies())[1].errors[0].m, "later");
});

test("a search counts once the visitor stops typing, the same words twice in a row once", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { mod, bodies } = await browser();
  mod.startCounting();
  for (const q of ["n", "ne", "neg", "negroni"]) mod.countSearch("list", q, 3);
  t.mock.timers.tick(1300);
  mod.countSearch("list", "negroni", 3);
  t.mock.timers.tick(1300);
  mod.countSearch("menu", "efe@example.com", 0);
  mod.countSearch("menu", "kina", 0);
  t.mock.timers.tick(1300);
  mod.flush();
  const events = (await bodies()).flatMap((b) => b.events);
  assert.deepEqual(
    events.map((e) => [e.k, e.q, e.n, e.x]),
    [
      ["search", "negroni", 3, "list"],
      ["search", "kina", 0, "menu"],
    ],
  );
});
