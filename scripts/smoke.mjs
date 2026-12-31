// Smoke test: visits every page in every world and reports
//  - console errors and uncaught exceptions
//  - horizontal overflow (page wider than the viewport) at phone and desktop width
//  - dotted capital İ inside English names (Turkish uppercase on a name without lang="en")
//  - a header wider than its row (the back button, logo and signs must fit at 390px)
//  - the back button: back after an in-site visit, up to the parent page after an outside link
//  - a visitor on another day than the server (UTC+14, UTC-11): no hydration error, the season kept
//  - Guided Making ("Yap"): opens over the drink, every step fits the screen, back closes it
//  - the wine, beer and coffee guide (2.3): a dish brings three glasses, a style opens, nothing gets wider
//  - the reading mode (1.9): opens on the book's drink, larger text still fits, the next page follows, back closes it
//  - the Mastery Path: a lesson's drink made and written down is stamped
//  - My Bar 2.0: the next bottle onto the list, bought onto the shelf; a recipe in oz, kept after a reload
//  - the Palate Journal: an entry written on a drink page shows there and in /defter
//  - how smoothly each world transition runs (frames per second, worst frame)
//
// Usage: npm run build && npx next start -p 3100   (in another terminal)
//        npm run smoke                              (BASE=http://localhost:3100 by default)
//        npm run smoke -- --quick                   (desktop only, fewer pages)
//        npm run smoke -- --pages --world tiki,jazz  (a part of the walk) · -- --rest (all but the walk)
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const BASE = process.env.BASE || "http://localhost:3100";
const QUICK = process.argv.includes("--quick");
// --pages: only the walk through the pages; --rest: everything else; --world a,b: these worlds only (parts can run side by side)
const WALK = !process.argv.includes("--rest");
const REST = !process.argv.includes("--pages");
const only = process.argv.indexOf("--world") > 0 ? process.argv[process.argv.indexOf("--world") + 1].split(",") : null;
const WORLDS = ["maison", "anatolia", "cosmos", "jazz", "sakura", "alchemist", "tiki", "boreal", "riviera"].filter((w) => !only || only.includes(w));
const PAGES = QUICK
  ? ["/", "/worlds", "/cocktails", "/cocktails/martini", "/atelier", "/ustalik", "/season", "/takvim", "/defter"]
  : ["/", "/worlds", "/cocktails", "/cocktails/martini", "/r/negroni.jazz.en", "/book", "/cellar", "/cellar/gin", "/atelier", "/lineage", "/concierge", "/fal", "/shot", "/rehber", "/bar", "/party", "/secret", "/season", "/takvim", "/offline", "/glass-ice", "/ustalik", "/defter", "/collection"];
const VIEWPORTS = QUICK ? [{ width: 1440, height: 900 }] : [{ width: 390, height: 844 }, { width: 1440, height: 900 }];

// English names that must never show a dotted İ: world names and cocktail names written with n("…")
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const NAMES = [
  ...readdirSync(new URL("../src/core/worlds", import.meta.url), { withFileTypes: true }).filter((d) => d.isDirectory())
    .flatMap((d) => [...read(`src/core/worlds/${d.name}/index.ts`).matchAll(/name: \{ tr: "([^"]+)", en: "\1" \}/g)].map((m) => m[1])),
  ...[...read("src/core/data/cocktails.ts").matchAll(/\bn\("([^"]+)"\)/g)].map((m) => m[1]),
].filter((s) => /i/.test(s));

const prefs = (world) => ({ world, palette: "noir", lang: "tr", favourites: [], bar: [], creations: [], zero: false, stamps: {}, traveller: "", jazzKey: true, party: { guests: 12, hours: 4, drinks: [{ id: "negroni" }, { id: "whiskey-sour" }, { id: "mojito" }, { id: "french-75", n: 10 }] } });

// the saved preferences and the cookie the server draws the page from (src/lib/prefsCookie.ts)
async function setPrefs(p, world) {
  await p.evaluate((v) => localStorage.setItem("garnish:prefs:v1", JSON.stringify(v)), prefs(world));
  await p.context().addCookies([{ name: "garnish", value: `${world}.noir.tr.0`, url: BASE }]);
}

const problems = [];
const report = (world, page, vp, kind, detail) => problems.push({ world, page, vp, kind, detail });

const fps = [];
const browser = await chromium.launch();
for (const vp of WALK ? VIEWPORTS : []) {
  const ctx = await browser.newContext({ viewport: vp });
  const p = await ctx.newPage();
  let errs = [];
  p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(BASE + "/");
  for (const world of WORLDS) {
    await setPrefs(p, world);
    for (const page of PAGES) {
      errs = [];
      const res = await p.goto(BASE + page, { waitUntil: "load" });
      if (!res || res.status() >= 400) report(world, page, vp.width, "http", res ? res.status() : "no response");
      await p.waitForTimeout(250);
      const out = await p.evaluate((names) => {
        const wide = document.documentElement.scrollWidth - window.innerWidth;
        const dotted = [];
        for (const el of document.querySelectorAll("body *")) {
          if (el.children.length) continue;
          const text = el.textContent?.trim();
          if (!text || !names.includes(text)) continue;
          const lang = el.closest("[lang]")?.getAttribute("lang");
          if (lang === "tr" && getComputedStyle(el).textTransform === "uppercase") dotted.push(text);
        }
        const nav = document.querySelector(".nav");
        const navWide = nav ? nav.scrollWidth - nav.clientWidth : 0;
        return { wide, navWide, dotted: [...new Set(dotted)] };
      }, NAMES);
      if (out.wide > 1) report(world, page, vp.width, "overflow", `${out.wide}px wider than the screen`);
      if (out.navWide > 1) report(world, page, vp.width, "header", `the header is ${out.navWide}px wider than its row`);
      if (out.dotted.length) report(world, page, vp.width, "dotted-İ", out.dotted.join(", "));
      for (const e of errs) report(world, page, vp.width, "console", e.slice(0, 200));
    }
  }
  await ctx.close();
}

if (REST) {
// The back button (src/lib/nav.ts): back when the visitor came from one of our pages, up otherwise
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  await p.goto(BASE + "/");
  await setPrefs(p, "anatolia");
  const at = () => new URL(p.url()).pathname;
  const expect = (what, want) => at() !== want && report("anatolia", what, 390, "back", `ended at ${at()}, wanted ${want}`);
  // an outside link straight to a drink: up to the list, then up to home
  await p.goto(BASE + "/cocktails/negroni", { waitUntil: "networkidle" });
  await p.locator(".back-btn").click();
  await p.waitForURL("**/cocktails");
  expect("/cocktails/negroni → up", "/cocktails");
  await p.goto(BASE + "/cellar/gin", { waitUntil: "networkidle" });
  await p.locator(".back-btn").click();
  await p.waitForURL("**/cellar");
  expect("/cellar/gin → up", "/cellar");
  // inside the site: from the home page into a drink and back again
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await p.locator("a[href^='/cocktails/']").first().click();
  await p.waitForURL("**/cocktails/*");
  await p.locator(".back-btn").click();
  await p.waitForURL(BASE + "/");
  expect("home → drink → back", "/");
  // the bottom bar: five tabs, the one you are in marked
  await p.locator(".tabbar a[href='/atelier']").click();
  await p.waitForURL("**/atelier");
  const tabs = await p.locator(".tabbar .tab").count();
  const on = await p.locator(".tabbar .tab.on").getAttribute("href");
  if (tabs !== 5 || on !== "/atelier") report("anatolia", "/atelier", 390, "tabbar", `${tabs} tabs, marked ${on}`);
  await ctx.close();
}

// Guided Making (roadmap 1.3): "Yap" opens the steps over the drink page; every step fits the screen
// at 390 px (nothing wider, the buttons on screen), the servings change the steps, back closes it.
for (const world of QUICK && !only ? ["maison", "tiki"] : WORLDS) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(BASE + "/");
  await setPrefs(p, world);
  const drink = { maison: "whiskey-sour", anatolia: "mojito", tiki: "pina-colada", sakura: "sicak-sarap" }[world] ?? "negroni";
  await p.goto(`${BASE}/cocktails/${drink}`, { waitUntil: "networkidle" });
  await p.locator(".make-btn").click();
  const opened = await p.locator(".guide").waitFor({ timeout: 5000 }).then(() => true, () => false);
  if (!opened) report(world, `guide ${drink}`, 390, "guide", "did not open");
  else {
    const one = await p.locator(".guide-progress li").count();
    await p.locator(".guide-step-btn").last().click();
    await p.locator(".guide-step-btn").last().click();
    const three = await p.locator(".guide-progress li").count();
    if (three < one) report(world, `guide ${drink}`, 390, "guide", `3 servings have ${three} steps, 1 has ${one}`);
    for (let i = 0; i < three; i++) {
      const out = await p.evaluate(() => {
        const next = document.querySelector(".guide-foot .btn:last-child")?.getBoundingClientRect();
        return { wide: document.documentElement.scrollWidth - innerWidth, stage: document.querySelector(".guide-stage").scrollWidth - document.querySelector(".guide-stage").clientWidth, off: !next || next.bottom > innerHeight || next.right > innerWidth };
      });
      if (out.wide > 1 || out.stage > 1) report(world, `guide ${drink} step ${i + 1}`, 390, "overflow", `${Math.max(out.wide, out.stage)}px wider`);
      if (out.off) report(world, `guide ${drink} step ${i + 1}`, 390, "guide", "the next button is off the screen");
      if (i < three - 1) await p.keyboard.press("ArrowRight");
    }
    await p.goBack();
    if (await p.locator(".guide").count()) report(world, `guide ${drink}`, 390, "guide", "back did not close it");
    if (!p.url().endsWith(`/cocktails/${drink}`)) report(world, `guide ${drink}`, 390, "guide", `back left the page for ${p.url()}`);
  }
  for (const e of errs) report(world, `guide ${drink}`, 390, "console", e.slice(0, 200));
  await ctx.close();
}

// The Palate Journal (roadmap 1.4): written from a drink page (stars, a note), it shows under the
// drink's actions and in /defter, where three entries draw the palate map.
for (const world of QUICK ? ["riviera"] : ["riviera", "sakura"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(BASE + "/");
  await setPrefs(p, world);
  for (const [drink, stars] of [["daiquiri", 5], ["negroni", 2], ["mojito", 4]]) {
    await p.goto(`${BASE}/cocktails/${drink}`, { waitUntil: "networkidle" });
    await p.locator(".j-write").click();
    await p.locator(`.j-rate button:nth-child(${stars})`).click();
    await p.locator(".j-panel textarea").fill(`${drink}: bir dahakine daha soğuk`);
    await p.locator(".j-actions .btn:not(.ghost)").click();
    const line = await p.locator(".j-line:not(.mp-line)").waitFor({ timeout: 4000 }).then(() => true, () => false);
    if (!line) report(world, `/cocktails/${drink}`, 390, "journal", "no journal line after writing");
  }
  await p.goto(`${BASE}/defter`, { waitUntil: "networkidle" });
  const entries = await p.locator(".j-entry").count();
  const lean = await p.locator(".palate-lean").count();
  if (entries !== 3 || !lean) report(world, "/defter", 390, "journal", `${entries} entries, palate map ${lean ? "drawn" : "missing"}`);
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 1) report(world, "/defter (journal)", 390, "overflow", `${wide}px wider than the screen`);
  for (const e of errs) report(world, "journal", 390, "console", e.slice(0, 200));
  await ctx.close();
}

// The wine, beer and coffee guide (roadmap 2.3), in every world on a phone: the longest dish, its answers, a style from them
await Promise.all((REST ? WORLDS : []).map(async (world) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => { if (m.type() === "error" && !/net::ERR/.test(m.text())) errs.push(m.text()); });
  const say = (detail) => report(world, "/rehber", 390, "guide", detail);
  await p.goto(BASE + "/offline", { waitUntil: "domcontentloaded" });
  await setPrefs(p, world);
  await p.goto(BASE + "/rehber", { waitUntil: "networkidle" });
  await p.locator(".rh-dishes button").nth(2).click();
  const answers = await p.locator(".rh-three li").count();
  if (answers !== 4) say(`${answers} answers for a dish, not 4`);
  else {
    await p.locator(".rh-three button").first().click();
    if (!(await p.locator(".rh-list .on .rh-more dl").waitFor({ timeout: 4000 }).then(() => true, () => false))) say("the wine did not open");
    if (await p.locator(".rh-list .on .rh-cold > span").count() !== 3) say("no cooling times");
  }
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 1) say(`${wide}px wider than the screen`);
  const broken = await p.evaluate(() => [...document.querySelectorAll(".rehber img")].filter((i) => i.complete && !i.naturalWidth).length);
  if (broken) say(`${broken} pictures missing`);
  for (const e of errs) report(world, "/rehber", 390, "console", e.slice(0, 200));
  await ctx.close();
}));
// The reading mode (roadmap 1.9), in every world on a phone: the largest text, the next page of the book, back
await Promise.all((REST ? WORLDS : []).map(async (world) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text())) errs.push(m.text()); });
  const say = (detail) => report(world, "/cocktails/negroni?oku=1", 390, "reading", detail);
  await p.goto(BASE + "/offline", { waitUntil: "domcontentloaded" });
  await setPrefs(p, world);
  await p.goto(BASE + "/cocktails/negroni?oku=1", { waitUntil: "load" });
  if (!(await p.locator(".reading[open]").waitFor({ timeout: 8000 }).then(() => true, () => false))) say("did not open");
  else {
    for (let i = 0; i < 3; i++) await p.locator(".reading-bar button").nth(1).click();
    const wide = await p.locator(".reading").evaluate((d) => d.scrollWidth - d.clientWidth);
    if (wide > 1) say(`${wide}px wider than the screen in the largest text`);
    await p.locator(".reading-foot a").click();
    const next = await p.waitForFunction(() => !location.pathname.endsWith("/negroni") && document.querySelector(".reading[open]"), null, { timeout: 8000 }).then(() => true, () => false);
    if (!next) say("the next page did not open");
    const at = new URL(p.url()).pathname;
    await p.goBack();
    await p.waitForTimeout(500);
    if (await p.locator(".reading").count()) say("back did not close it");
    if (new URL(p.url()).pathname !== at) say(`back left the drink for ${p.url()}`);
  }
  for (const e of errs) report(world, "/cocktails/negroni?oku=1", 390, "console", e.slice(0, 200));
  await ctx.close();
}));

// The Mastery Path (roadmap 1.5): a lesson's "Yap" opens the guide on the drink, "Deftere yaz" on
// its last screen saves it as made, the stamp's toast shows, and the drink is stamped on /ustalik.
for (const world of QUICK ? ["jazz"] : ["jazz", "boreal"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(BASE + "/");
  await setPrefs(p, world);
  await p.goto(`${BASE}/ustalik`, { waitUntil: "networkidle" });
  await p.locator("#ders-1 .mp-drink .btn").first().click();
  const opened = await p.locator(".guide").waitFor({ timeout: 6000 }).then(() => true, () => false);
  if (!opened) report(world, "/ustalik → Yap", 390, "mastery", "the guide did not open");
  else {
    const steps = await p.locator(".guide-progress li").count();
    for (let i = 1; i < steps; i++) await p.keyboard.press("ArrowRight");
    await p.locator(".guide-end .btn").first().click();
    await p.locator(".j-actions .btn:not(.ghost)").click();
    const toast = await p.locator(".mp-toast").waitFor({ timeout: 8000 }).then(() => true, () => false);
    if (!toast) report(world, "/ustalik → Yap", 390, "mastery", "no stamp after saving the drink as made");
  }
  await p.goto(`${BASE}/ustalik`, { waitUntil: "networkidle" });
  const got = await p.locator(".mp-drink.got").count();
  if (got !== 1) report(world, "/ustalik", 390, "mastery", `${got} drinks stamped, 1 expected`);
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 1) report(world, "/ustalik (stamped)", 390, "overflow", `${wide}px wider than the screen`);
  for (const e of errs) report(world, "mastery", 390, "console", e.slice(0, 200));
  await ctx.close();
}

// My Bar 2.0 (roadmap 1.6): with a shelf, the next bottles show; one goes onto the shopping list and,
// bought, onto the shelf. A drink page read in ounces stays in ounces after a reload (the cookie
// carries the unit, so the server draws it: no hydration error), and "3 glasses" triples the pours.
for (const world of QUICK ? ["riviera"] : ["riviera", "tiki"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(BASE + "/");
  await setPrefs(p, world);
  const shelf = ["lemon", "lime", "simple", "soda", "egg-white", "gin", "campari", "sweet-vermouth", "bourbon"];
  await p.evaluate((b) => {
    const v = JSON.parse(localStorage.getItem("garnish:prefs:v1"));
    localStorage.setItem("garnish:prefs:v1", JSON.stringify({ ...v, bar: b, shopping: [] }));
  }, shelf);
  await p.goto(`${BASE}/bar`, { waitUntil: "networkidle" });
  const picks = await p.locator(".mb-pick").count();
  if (picks < 1) report(world, "/bar", 390, "bar", "no next bottle for a shelf of nine");
  else {
    await p.locator(".mb-pick").first().locator(".mb-pick-actions button.btn:not(.ghost)").click();
    const listed = await p.locator(".mb-lines li").count();
    if (listed !== 1) report(world, "/bar", 390, "bar", `${listed} lines on the list after one "Listeye ekle"`);
    else {
      await p.locator(".mb-lines li .chip").click();
      const after = await p.locator(".mb-lines li").count();
      const bottles = await p.locator(".mb-stats .stat b").first().textContent();
      if (after !== 0 || bottles?.trim() !== String(shelf.length + 1)) report(world, "/bar", 390, "bar", `"Aldım" left ${after} lines and ${bottles} on the shelf`);
    }
  }
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 1) report(world, "/bar (a shelf)", 390, "overflow", `${wide}px wider than the screen`);
  await p.goto(`${BASE}/cocktails/negroni`, { waitUntil: "networkidle" });
  await p.locator(".recipe-tools .unit-switch button", { hasText: "oz" }).click();
  const amount = () => p.locator(".bar-recipe li .ml").first().textContent();
  if (!(await amount())?.includes("oz")) report(world, "/cocktails/negroni", 390, "bar", `oz chosen, the pour reads "${await amount()}"`);
  await p.reload({ waitUntil: "networkidle" });
  if ((await amount())?.trim() !== "1 oz") report(world, "/cocktails/negroni", 390, "bar", `after a reload the pour reads "${await amount()}", 1 oz expected`);
  await p.locator(".servings button").last().click();
  await p.locator(".servings button").last().click();
  if ((await amount())?.trim() !== "3 oz") report(world, "/cocktails/negroni", 390, "bar", `3 glasses read "${await amount()}", 3 oz expected`);
  for (const e of errs) report(world, "my bar", 390, "console", e.slice(0, 200));
  await ctx.close();
}

// Another day than the server's (Dec 2026): the server runs on UTC, and from 00:00 to 03:00 a visitor in
// Turkey is a day ahead (a week ahead on Monday nights). Anything drawn from the date then differed
// between the server's HTML and the browser: React threw #418, drew the whole page again and dropped
// the season the boot script had set. Kiritimati (UTC+14) and Pago Pago (UTC-11) are on another day
// than UTC at almost any hour.
for (const tz of ["Pacific/Kiritimati", "Pacific/Pago_Pago"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: tz });
  await ctx.addInitScript(() => document.addEventListener("DOMContentLoaded", () => (window.__bootSeason = document.documentElement.dataset.season ?? "")));
  const p = await ctx.newPage();
  await p.goto(BASE + "/");
  await setPrefs(p, "sakura");
  for (const page of ["/", "/secret", "/season", "/atelier", "/takvim", "/cocktails"]) {
    const errs = [];
    p.removeAllListeners("pageerror");
    p.on("pageerror", (e) => errs.push(String(e)));
    await p.goto(BASE + page, { waitUntil: "networkidle" });
    await p.waitForTimeout(400);
    const { boot, now } = await p.evaluate(() => ({ boot: window.__bootSeason, now: document.documentElement.dataset.season ?? "" }));
    for (const e of errs) report("sakura", page, 390, `time zone ${tz}`, e.slice(0, 160));
    if (boot !== now) report("sakura", page, 390, `time zone ${tz}`, `season "${boot}" from the boot script, "${now}" after hydration`);
  }
  await ctx.close();
}

// World transitions, played from /worlds the way a visitor would
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
// The site glides when a script scrolls (scroll-behavior: smooth). When a first click misses on a slow machine,
// Playwright scrolls and clicks while the page is still moving: the pointer lands on the next door, again and again.
await ctx.addInitScript(() =>
  document.addEventListener("DOMContentLoaded", () => document.documentElement.style.setProperty("scroll-behavior", "auto", "important")),
);
const p = await ctx.newPage();
await p.goto(BASE + "/");
await setPrefs(p, "riviera");
await p.goto(BASE + "/worlds", { waitUntil: "networkidle" });
for (const world of WORLDS) {
  // a journey ends in the new world's room (/): back to the doors for the next one
  if (new URL(p.url()).pathname !== "/worlds") await p.goto(BASE + "/worlds", { waitUntil: "load" });
  await p.waitForTimeout(400);
  await p.evaluate(() => window.scrollTo(0, 0));
  const measure = p.evaluate(
    () =>
      new Promise((done) => {
        let n = 0, worst = 0;
        const t0 = performance.now();
        let last = t0;
        const tick = (t) => {
          n++;
          worst = Math.max(worst, t - last);
          last = t;
          if (t - t0 < 1800) requestAnimationFrame(tick);
          else done({ fps: Math.round(n / ((t - t0) / 1000)), worst: Math.round(worst) });
        };
        requestAnimationFrame(tick);
      }),
  );
  await p.locator(`#portal-${world} .portal-face`).click();
  if (world === "maison") await p.locator("#portal-maison .portal-step .btn").last().click();
  const m = await measure;
  await p.waitForTimeout(600);
  // arrive first: on a slow machine the world is still on its way when the measuring ends
  const home = await p.waitForURL((u) => u.pathname === "/", { timeout: 6000 }).then(() => true, () => false);
  if (!home) report(world, "/worlds", 1440, "transition", `did not arrive in the room (${p.url()})`);
  const now = await p.evaluate(() => JSON.parse(localStorage.getItem("garnish:prefs:v1")).world);
  if (now !== world) report(world, "/worlds", 1440, "transition", `ended in ${now}`);
  fps.push({ world, ...m });
}
}
await browser.close();

if (fps.length) console.log("\nTransitions (headless, no GPU: compare worlds with each other, not with a real phone)");
for (const f of fps) console.log(`  ${f.world.padEnd(10)} ${String(f.fps).padStart(3)} fps   worst frame ${f.worst} ms`);
console.log(`\nChecked ${WORLDS.length} worlds × ${PAGES.length} pages × ${VIEWPORTS.length} screen sizes.`);
if (!problems.length) console.log("No problems found.");
else {
  console.log(`${problems.length} problem(s):`);
  for (const x of problems) console.log(`  [${x.kind}] ${x.world} ${x.page} @${x.vp}px: ${x.detail}`);
  process.exitCode = 1;
}
