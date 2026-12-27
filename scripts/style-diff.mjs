// Style diff: proof that a CSS refactor changed nothing on screen.
//
// Opens the same page in two servers (before and after), freezes time, randomness and every
// animation, then compares the computed style of every element and of its ::before/::after,
// property by property. Usage, with the old build on :3100 and the new one on :3300:
//   node scripts/style-diff.mjs                       every page × every world (and Maison's palettes) × 390/1280
//   node scripts/style-diff.mjs --world jazz --page /cocktails --width 390
//   node scripts/style-diff.mjs --a http://localhost:3100 --b http://localhost:3300
// Also opens the gate (first visit) and the Garnish menu. Prints each difference once per
// selector and property, with where it was seen; exit code 1 when anything differs.
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const arg = (name, dflt) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : dflt;
};
const A = arg("a", "http://localhost:3100");
const B = arg("b", "http://localhost:3300");
const WORLDS = ["maison", "maison-midnight", "maison-bordeaux", "anatolia", "cosmos", "jazz", "sakura", "alchemist", "tiki", "boreal", "riviera"];
const PAGES = ["/", "/worlds", "/cocktails", "/cocktails?q=gin#all", "/cocktails/martini", "/cocktails/glogg", "/r/negroni.jazz.en", "/book", "/cellar", "/cellar/gin", "/atelier", "/lineage", "/concierge", "/fal", "/shot", "/rehber", "/bar", "/party", "/secret", "/season", "/takvim", "/kart/geri-sayim.jazz.tr?ad=Ada", "/offline", "/glass-ice", "/ustalik", "/defter", "/collection", "#menu", "#gate"];
const worlds = arg("world") ? arg("world").split(",") : WORLDS;
const pages = arg("page") ? arg("page").split(",") : PAGES;
const widths = arg("width") ? arg("width").split(",").map(Number) : [390, 1280];
const NOW = new Date("2026-12-13T21:30:00");

// sub-pixel layout noise (text measured a hair differently from one load to the next) is not a difference
// and a zero is a zero: the minifier writes 0 where the world files keep 0% (computed 0px against 0%)
const zero = (v) => String(v).replace(/(^|[^\d.])0(?:px|%)/g, "$10");
const same = (a, b) => {
  if (a === b) return true;
  const [x, y] = [zero(a), zero(b)];
  if (x === y) return true;
  const nx = String(x).match(/-?[\d.]+(?:e-?\d+)?/g);
  const ny = String(y).match(/-?[\d.]+(?:e-?\d+)?/g);
  if (!nx || !ny || nx.length !== ny.length) return false;
  if (String(x).replace(/-?[\d.]+(?:e-?\d+)?/g, "#") !== String(y).replace(/-?[\d.]+(?:e-?\d+)?/g, "#")) return false;
  return nx.every((v, i) => Math.abs(Number(v) - Number(ny[i])) <= 0.25);
};

// A custom property's computed value is its text as written: the site's stylesheet is minified by
// Next (#d9b25f59, .35) and the world files are served as written (rgba(217, 178, 95, 0.35)).
// Same colour, same number: written one way before comparing.
function installNorm() {
  const hex = (h) => {
    let x = h.slice(1);
    if (x.length <= 4) x = [...x].map((c) => c + c).join("");
    const n = (i) => parseInt(x.slice(i, i + 2), 16);
    return `rgba(${n(0)},${n(2)},${n(4)},${x.length === 8 ? +(n(6) / 255).toFixed(2) : 1})`;
  };
  window.__norm = (v) =>
    v
      .trim()
      .toLowerCase()
      .replace(/'/g, '"')
      .replace(/#[0-9a-f]{3,8}\b/g, (h) => ([4, 5, 7, 9].includes(h.length) ? hex(h) : h))
      .replace(/\s*([,()/])\s*/g, "$1")
      .replace(/rgba?\(([\d.]+),([\d.]+),([\d.]+)(?:,([\d.]+))?\)/g, (_, r, g, b, a) => `rgba(${+r},${+g},${+b},${a === undefined ? 1 : +(+a).toFixed(2)})`)
      .replace(/(^|[^\d.])0+\.(\d)/g, "$1.$2")
      .replace(/(^|[^\d.])0(px|em|rem|%)/g, "$10")
      .replace(/\s+/g, " ");
}

// what a page holds: its elements in document order, each with every computed property.
// In the page each element becomes a short hash (numbers rounded); only the ones whose hash
// differs between the two builds are read in full and compared with the tolerance above.
function hashes() {
  const els = [document.documentElement, ...document.querySelectorAll("html *")].filter((e) => !["HEAD", "SCRIPT", "STYLE", "LINK", "META", "TITLE", "NOSCRIPT", "TEMPLATE"].includes(e.tagName) && !e.closest("head"));
  window.__els = [];
  const fnv = (str) => {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  };
  const text = (cs) => {
    // custom properties come in the order they were declared, which moving a rule changes
    const names = [...cs].sort();
    let t = "";
    for (const n of names) t += n + ":" + (n.startsWith("--") ? window.__norm(cs.getPropertyValue(n)) : cs.getPropertyValue(n)).replace(/-?\d+\.\d+/g, (n) => String(Math.round(Number(n)))) + ";";
    return t;
  };
  const out = [];
  for (const e of els) {
    window.__els.push([e, null]);
    out.push(fnv(text(getComputedStyle(e))));
    for (const pseudo of ["::before", "::after"]) {
      const cs = getComputedStyle(e, pseudo);
      if (cs.content && cs.content !== "none" && cs.content !== "normal") {
        window.__els.push([e, pseudo]);
        out.push(fnv(text(cs)));
      }
    }
  }
  return out;
}
function details(idx) {
  const name = (e) => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : e.getAttribute("class") ? "." + e.getAttribute("class").trim().split(/\s+/)[0] : "");
  return idx.map((i) => {
    const [e, pseudo] = window.__els[i];
    const cs = getComputedStyle(e, pseudo);
    const o = {};
    for (let k = 0; k < cs.length; k++) o[cs[k]] = cs[k].startsWith("--") ? window.__norm(cs.getPropertyValue(cs[k])) : cs.getPropertyValue(cs[k]);
    return [(e.parentElement ? name(e.parentElement) + " > " : "") + name(e) + (pseudo ?? ""), o];
  });
}

async function open(browser, base, world, page, width) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
  const p = await ctx.newPage();
  await p.clock.setFixedTime(NOW);
  await p.addInitScript(installNorm);
  await p.addInitScript(() => {
    let s = 42;
    Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  });
  if (page !== "#gate") {
    const [w, pal = "noir"] = world.split("-");
    await ctx.addCookies([{ name: "garnish", value: `${w}.${pal}.tr.0`, url: base }]);
    await p.addInitScript(
      ([w, pal]) => {
        if (!localStorage.getItem("garnish:prefs:v1"))
          localStorage.setItem("garnish:prefs:v1", JSON.stringify({ world: w, palette: pal, lang: "tr", favourites: ["negroni", "nar-royale"], bar: ["gin", "campari"], creations: [], zero: false, stamps: { [w + ":arrival"]: "2026-12-01" }, traveller: "Ada", jazzKey: true, advent: { 2027: [1, 2, 5] } }));
        localStorage.setItem(`garnish:opening:yilbasi-2027`, "1");
      },
      [w, pal],
    );
  }
  const path = page.startsWith("#") ? "/" : page;
  await p.goto(base + path, { waitUntil: "networkidle" });
  if (page === "#menu") await p.click("button.brand");
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(1200);
  await p.evaluate(() => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 0; }));
  return { ctx, p, h: await p.evaluate(hashes) };
}

const browser = await chromium.launch();
const found = new Map(); // "label | prop" → { a, b, where: Set }
let checked = 0;
for (const world of page_worlds()) {
  for (const page of pages) {
    if (page === "#gate" && world !== worlds[0]) continue;
    for (const width of widths) {
      const where = `${page} ${page === "#gate" ? "" : world} ${width}`;
      const before = found.size;
      const [va, vb] = await Promise.all([open(browser, A, world, page, width), open(browser, B, world, page, width)]);
      checked++;
      if (va.h.length !== vb.h.length) {
        found.set(`(element count) | ${where}`, { a: va.h.length, b: vb.h.length, where: new Set([where]) });
      } else {
        const all = va.h.flatMap((h, i) => (h === vb.h[i] ? [] : [i]));
        if (all.length > 400) found.set(`(${all.length} elements differ; the first 400 compared) | ${where}`, { a: "", b: "", where: new Set([where]) });
        const idx = all.slice(0, 400);
        if (idx.length) {
          const [da, db] = await Promise.all([va.p.evaluate(details, idx), vb.p.evaluate(details, idx)]);
          da.forEach(([label, pa], n) => {
            const pb = db[n][1];
            for (const prop of Object.keys(pa)) {
              if (same(pa[prop], pb[prop])) continue;
              const k = `${label} | ${prop}`;
              const f = found.get(k) ?? { a: pa[prop], b: pb[prop], where: new Set() };
              f.where.add(where);
              found.set(k, f);
            }
          });
        }
      }
      await Promise.all([va.ctx.close(), vb.ctx.close()]);
      // x: this view brought a new difference (one already seen elsewhere only adds a place to it)
      process.stdout.write(found.size > before ? "x" : ".");
    }
  }
}
await browser.close();
function page_worlds() {
  return worlds;
}

console.log(`\nChecked ${checked} page × world × width views.`);
if (!found.size) {
  console.log("No differences.");
  process.exit(0);
}
console.log(`${found.size} difference(s):`);
for (const [k, f] of found) {
  const where = [...f.where];
  console.log(`  ${k}\n      before: ${String(f.a).slice(0, 160)}\n      after:  ${String(f.b).slice(0, 160)}\n      seen:   ${where.slice(0, 4).join(", ")}${where.length > 4 ? ` (+${where.length - 4})` : ""}`);
}
process.exit(1);
