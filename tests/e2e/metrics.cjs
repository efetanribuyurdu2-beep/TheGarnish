// Counting end to end (roadmap 0.6): real pages in Chromium → /api/olay → the database functions
// (in PGlite, behind tests/support/fake-supabase.mjs) → /olcum.
//
//   node tests/support/fake-supabase.mjs &
//   SUPABASE_URL=http://127.0.0.1:4030 SUPABASE_ANON_KEY=anon-test-key SUPABASE_SERVICE_ROLE_KEY=service-test-key \
//     OLCUM_KEY=olcum-test-key-123 npx next start -p 3100 &
//   node tests/e2e/metrics.cjs            (SHOTS=<dir> for screenshots of /olcum at 1280 and 390)
//
// A visitor on an iPhone in Anatolia (Instagram link, a drink made, saved, shared, two searches, 0%, a
// journey to Sakura, an error); one whose browser asks not to be tracked (errors only); an automated
// browser (nothing); one who switches counting off in the footer (nothing more); then the owner's page.
const { chromium } = require("playwright");

const BASE = process.env.BASE ?? "http://127.0.0.1:3100";
const FAKE = process.env.FAKE ?? "http://127.0.0.1:4030";
const KEY = process.env.OLCUM_KEY ?? "olcum-test-key-123";
const SHOTS = process.env.SHOTS;
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

let pass = 0;
let fail = 0;
const ok = (cond, what) => {
  if (cond) pass++;
  else fail++;
  console.log(cond ? "  ✓" : "  ✗", what);
};
const rows = () => fetch(`${FAKE}/__rows`).then((r) => r.json());
const prefs = (world) => ({ world, palette: "noir", lang: "tr", favourites: [], bar: [], creations: [], zero: false, stamps: {}, traveller: "Efe Test", jazzKey: true });

async function visitor(browser, { count = true, dnt = false, world = "anatolia", desktop = false } = {}) {
  const ctx = await browser.newContext(
    desktop ? { viewport: { width: 1280, height: 900 } } : { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: IPHONE, deviceScaleFactor: 1 },
  );
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
  await ctx.addInitScript(
    ({ count, dnt }) => {
      if (count) window.__garnishCount = true;
      if (dnt) Object.defineProperty(Navigator.prototype, "doNotTrack", { get: () => "1" });
    },
    { count, dnt },
  );
  await ctx.addInitScript((v) => {
    if (!localStorage.getItem("garnish:prefs:v1")) localStorage.setItem("garnish:prefs:v1", JSON.stringify(v));
  }, prefs(world));
  await ctx.addCookies([{ name: "garnish", value: `${world}.noir.tr.0`, url: BASE }]);
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  let posts = 0;
  page.on("request", (r) => r.url().endsWith("/api/olay") && posts++);
  return { ctx, page, errors, posts: () => posts };
}

const settle = (page, ms = 3200) => page.waitForTimeout(ms);

(async () => {
  // a beacon sent while a page unloads leaves from the browser itself, with the browser's own user
  // agent, not the context's ("HeadlessChrome", a robot to /api/olay): the whole browser is an iPhone
  const browser = await chromium.launch({ args: [`--user-agent=${IPHONE}`] });
  const before = await rows();

  console.log("a visitor on an iPhone, from Instagram");
  const a = await visitor(browser);
  await a.page.goto(`${BASE}/`, { referer: "https://www.instagram.com/p/xyz123/?igsh=secret", waitUntil: "networkidle" });
  await a.page.goto(`${BASE}/cocktails/negroni`, { waitUntil: "networkidle" });
  await a.page.click(".make-btn");
  await a.page.click('.detail-actions button[aria-pressed="false"]');
  await a.page.click(".share-btn");
  await a.page.click(".share-link .btn");
  await a.page.keyboard.press("Escape");
  await a.page.goto(`${BASE}/cocktails#all`, { waitUntil: "networkidle" });
  const box = a.page.locator(".find .find-field input");
  await box.fill("rakı");
  await settle(a.page, 1600);
  await box.fill("zzqx");
  await settle(a.page, 1600);
  await a.page.click(".zero-toggle");
  await a.page.evaluate(() => setTimeout(() => {
    throw new Error("e2e boom for efe@example.com at /r/~eyJieSI6IkVmZSJ9");
  }, 0));
  await a.page.goto(`${BASE}/worlds`, { waitUntil: "networkidle" });
  await a.page.click('.portal-face[aria-label^="Sakura"]');
  await settle(a.page, 2400);
  await a.page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await settle(a.page);
  await a.ctx.close();
  await new Promise((r) => setTimeout(r, 800));

  let now = await rows();
  const fresh = now.events.slice(before.events.length);
  const visits = [...new Set(fresh.map((e) => e.visit))];
  if (process.env.DEBUG) console.log(fresh.map((e) => [e.kind, e.page, e.d, e.x, e.q, e.n, e.world].join(" ")), a.errors);
  ok(visits.length === 1, "one visit, one id");
  const kinds = new Set(fresh.map((e) => e.kind));
  for (const k of ["day", "view", "make", "fav", "share", "search", "zero", "travel"]) ok(kinds.has(k), `counted: ${k}`);
  const day = fresh.find((e) => e.kind === "day");
  ok(day && day.first && day.day, "the device said it is here today, with its first day");
  const drink = fresh.find((e) => e.kind === "view" && e.page === "/cocktails/[id]");
  ok(drink && drink.d === "negroni" && drink.world === "anatolia" && drink.lang === "tr" && drink.device === "phone" && drink.browser === "safari", "the drink page: its drink, world, language, phone, Safari");
  ok(fresh.find((e) => e.kind === "view")?.ref === "instagram.com", "where the visit came from: the host only");
  ok(fresh.some((e) => e.kind === "make" && e.d === "negroni") && fresh.some((e) => e.kind === "fav" && e.d === "negroni"), "Yap and the saved drink");
  ok(fresh.some((e) => e.kind === "share" && e.d === "negroni" && e.x === "link"), "the share, with its channel");
  ok(fresh.some((e) => e.kind === "search" && e.q === "raki" && e.n > 0 && e.x === "list"), "a search, folded, with its results");
  ok(fresh.some((e) => e.kind === "search" && e.q === "zzqx" && e.n === 0), "a search that found nothing");
  ok(!fresh.some((e) => e.kind === "search" && ["r", "ra", "zz"].includes(e.q)), "half-typed words are not counted");
  ok(fresh.some((e) => e.kind === "zero" && e.d === "on"), "0% switched on");
  ok(fresh.some((e) => e.kind === "travel" && e.d === "sakura" && e.x === "anatolia"), "the journey from Anatolia to Sakura");
  ok(fresh.some((e) => e.kind === "view" && e.world === "sakura" && e.zero === true), "after it, pages in Sakura with 0% on");
  const err = now.errors.find((e) => e.message.includes("e2e boom"));
  ok(err && err.kind === "client" && err.page === "/cocktails" && err.browser === "safari", "the error, with its page and browser");
  ok(err && !err.message.includes("efe@") && !err.message.includes("eyJ"), "the error lost the address and the share code");
  const all = JSON.stringify(now);
  ok(!all.includes("igsh") && !all.includes("xyz123") && !all.includes("Efe Test"), "no path, query or passport name was stored");
  ok(a.errors.length === 1 && a.errors[0].includes("e2e boom"), `no other console errors (${a.errors.length})`);

  console.log("a browser that asks not to be tracked");
  const b = await visitor(browser, { dnt: true, world: "riviera" });
  await b.page.goto(`${BASE}/cocktails/aperol-spritz`, { waitUntil: "networkidle" });
  await b.page.evaluate(() => setTimeout(() => {
    throw new Error("dnt boom");
  }, 0));
  await settle(b.page);
  await b.ctx.close();
  await new Promise((r) => setTimeout(r, 800));
  let after = await rows();
  ok(after.events.length === now.events.length, "no events from it");
  ok(after.errors.some((e) => e.message.includes("dnt boom") && e.world === "riviera"), "its error still arrives");

  console.log("an automated browser");
  const c = await visitor(browser, { count: false });
  await c.page.goto(`${BASE}/cocktails/negroni`, { waitUntil: "networkidle" });
  await c.page.click(".make-btn");
  await c.page.evaluate(() => setTimeout(() => {
    throw new Error("robot boom");
  }, 0));
  await settle(c.page);
  ok(c.posts() === 0, "sends nothing at all");
  await c.ctx.close();

  console.log("a visitor who switches counting off");
  const d = await visitor(browser, { world: "tiki" });
  await d.page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await settle(d.page);
  const mid = await rows();
  const note = d.page.locator(".footer .count-note");
  ok((await note.innerText()).includes("adsız"), "the footer says how visits are counted");
  await note.locator("button").click();
  ok((await note.innerText()).includes("hiçbir şey sayılmıyor"), "and that this device is no longer counted");
  ok((await d.page.evaluate(() => [localStorage.getItem("garnish:count"), localStorage.getItem("garnish:first")])).join() === "off,", "the device forgot its first day");
  await d.page.goto(`${BASE}/cocktails/mai-tai`, { waitUntil: "networkidle" });
  await d.page.click(".make-btn");
  await settle(d.page);
  await d.ctx.close();
  await new Promise((r) => setTimeout(r, 800));
  ok((await rows()).events.length === mid.events.length, "nothing more from it");

  console.log("junk at the door");
  const junk = await fetch(`${BASE}/api/olay`, { method: "POST", body: "{not json", headers: { "user-agent": IPHONE } });
  const big = await fetch(`${BASE}/api/olay`, { method: "POST", body: JSON.stringify({ visit: "11111111-1111-4111-8111-111111111111", events: [{ k: "view", p: "/" }] }), headers: { "user-agent": "Googlebot/2.1" } });
  ok(junk.status === 204 && big.status === 204, "always 204, nothing said back");

  console.log("the owner's page");
  const o = await visitor(browser, { desktop: true, world: "jazz" });
  let res = await o.page.goto(`${BASE}/olcum`, { waitUntil: "networkidle" });
  ok(res.status() === 200 && (await o.page.locator(".ol-key").count()) === 1 && (await o.page.locator(".ol-summary").count()) === 0, "asks for the key first, shows nothing");
  ok((await o.page.getAttribute('meta[name="robots"]', "content"))?.includes("noindex"), "not for search engines");
  await o.page.fill(".ol-key input[name=key]", "wrong-key-123456");
  await o.page.click(".ol-key .ol-btn");
  await o.page.waitForLoadState("networkidle");
  ok((await o.page.locator(".ol-msg").innerText()).includes("yanlış"), "a wrong key is refused");
  await o.page.fill(".ol-key input[name=key]", KEY);
  await o.page.click(".ol-key .ol-btn");
  await o.page.waitForLoadState("networkidle");
  const cookie = (await o.ctx.cookies(`${BASE}/olcum`)).find((x) => x.name === "garnish-olcum");
  ok(cookie && cookie.httpOnly && cookie.path === "/olcum" && cookie.sameSite === "Strict" && !cookie.value.includes(KEY), "the right key leaves an HttpOnly cookie for this page (not the key)");
  ok((await o.page.locator(".ol-summary").count()) >= 1, "the numbers");
  const text = await o.page.locator(".olcum").innerText();
  ok(text.includes("Negroni"), "the drink");
  ok(text.includes("zzqx"), "the search that found nothing");
  ok(text.includes("e2e boom") && text.includes("dnt boom") && !text.includes("robot boom"), "the errors, not the robot's");
  ok(text.includes("instagram.com"), "where visits came from");
  ok(text.includes("Sakura"), "the worlds");
  ok(/Bu cihaz sayılıyor/.test(text), "says whether this device is counted");
  const wide = await o.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(wide <= 0, `no sideways scroll at 1280 (${wide})`);
  if (SHOTS) await o.page.screenshot({ path: `${SHOTS}/olcum-1280.png`, fullPage: true });
  await o.page.click('.ol-seg a[href="/olcum?gun=7"]');
  await o.page.waitForURL(/gun=7/);
  await o.page.waitForLoadState("networkidle");
  ok(o.page.url().endsWith("/olcum?gun=7") && (await o.page.locator('.ol-seg a[aria-current="page"]').innerText()).includes("7"), "the period changes");
  await o.page.setViewportSize({ width: 390, height: 844 });
  await o.page.waitForTimeout(300);
  const narrow = await o.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(narrow <= 0, `no sideways scroll at 390 (${narrow})`);
  if (SHOTS) await o.page.screenshot({ path: `${SHOTS}/olcum-390.png`, fullPage: true });
  await settle(o.page, 2800);
  const last = await rows();
  ok(!last.events.some((e) => e.page === "/other" || e.page === "/olcum"), "the owner's page is never counted");
  await o.page.click(".ol-head-tools .ol-link");
  await o.page.waitForLoadState("networkidle");
  ok((await o.page.locator(".ol-key").count()) === 1, "Çıkış closes it again");
  ok(o.errors.length === 0, `no console errors on the owner's page (${o.errors.join(" | ")})`);
  await o.ctx.close();

  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
