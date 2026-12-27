// Design audit (roadmap 0.8): measures what makes a page hard to read, in every world.
//  - type:     text smaller than the floor (12px anywhere, 11px for the tab bar's labels, 14px for running text on a phone)
//  - weight:   running text under 20px lighter than 400 (thin strokes vanish on a dark wall)
//  - contrast: text against the colour actually behind it (WCAG: 4.5 for small, 3 for large text)
//  - measure:  running text wider than 80 characters a line
//  - ornament: a decoration drawn over text (aria-hidden art laid out on top of a text box)
//
// Usage: npm run build && npx next start -p 3100   (in another terminal)
//        npm run design [-- --world maison] [--page /cellar/gin] [--json out.json]   (BASE=http://localhost:3100)
// Prints a summary per check, then the worst offenders by selector. Exit code 1 when anything is found.
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const BASE = process.env.BASE || "http://localhost:3100";
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const ALL_WORLDS = ["maison", "anatolia", "cosmos", "jazz", "sakura", "alchemist", "tiki", "boreal", "riviera"];
const WORLDS = arg("--world") ? [arg("--world")] : ALL_WORLDS;
const ALL_PAGES = ["/", "/worlds", "/cocktails", "/cocktails?q=gin#all", "/cocktails/martini", "/cellar", "/cellar/gin", "/atelier", "/lineage", "/concierge", "/fal", "/shot", "/rehber", "/bar", "/party", "/secret", "/season", "/takvim", "/glass-ice", "/ustalik", "/defter", "/collection", "/book"];
const PAGES = arg("--page") ? [arg("--page")] : ALL_PAGES;
const VIEWPORTS = [{ width: 390, height: 844, phone: true }, { width: 1280, height: 860, phone: false }];

// a Palate Journal with enough entries for the map (made and had, stars, a note, a place)
const JOURNAL = [
  { id: "j0003", drink: "daiquiri", kind: "made", rating: 5, note: "Limonu biraz azaltırım; çok dengeli, bir dahakine daha soğuk bir kadehte.", date: "2026-12-14" },
  { id: "j0002", drink: "negroni", kind: "had", rating: 2, note: "", place: "Karaköy", date: "2026-12-12" },
  { id: "j0001", drink: "mojito", kind: "made", rating: 4, note: "Nane taze olunca bambaşka.", date: "2026-12-10", servings: 3 },
];
const prefs = (world) => ({ world, palette: "noir", lang: "tr", favourites: ["negroni", "martini"], bar: ["gin", "campari", "sweet-vermouth", "lemon", "lime", "simple", "soda", "bourbon"], shopping: ["dry-vermouth", "cointreau"], creations: [], zero: false, stamps: { [`${world}:arrival`]: "2026-12-01" }, traveller: "Ada", jazzKey: true, party: { guests: 12, hours: 4, drinks: [{ id: "negroni" }, { id: "mojito" }] }, journal: JOURNAL });

// runs in the page: every visible text box, with what is behind it and what is drawn over it
function measure(phone) {
  // any CSS colour (rgb, oklch, color-mix…) → [r, g, b, a] through a 1×1 canvas
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const parse = (c) => {
    if (!c || c === "transparent" || c === "rgba(0, 0, 0, 0)") return null;
    pen.clearRect(0, 0, 1, 1);
    pen.fillStyle = "#000";
    pen.fillStyle = c;
    pen.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data;
    return a ? [r, g, b, a / 255] : null;
  };
  const lum = ([r, g, b]) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const over = (top, bottom) => { const a = top[3]; return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const root = parse(getComputedStyle(document.body).backgroundColor) || [0, 0, 0, 1];
  // the colour behind an element: its ancestors' backgrounds laid over each other, the page's at the bottom;
  // a gradient counts as the average of its colours; a picture (svg, url) makes the answer a guess, flagged as such
  const behind = (el) => {
    const layers = [];
    let guess = false;
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      const cs = getComputedStyle(n);
      const c = parse(cs.backgroundColor);
      // a paper laid under the words by a ::before (the world menus' cards): its colour, or a picture
      const pb = getComputedStyle(n, "::before");
      if (pb.content !== "none" && /absolute|fixed/.test(pb.position) && Number(pb.zIndex) < 0) {
        const pc = parse(pb.backgroundColor);
        if (pb.backgroundImage !== "none") guess = true;
        else if (pc && pc[3] > 0.05) layers.push(pc);
      }
      // an element's picture is painted over its colour: walking outwards, the picture comes first
      if (cs.backgroundImage !== "none") {
        // a rivet or a dot (a radial gradient whose colours all end within a few pixels) is not what the words sit on
        const img = cs.backgroundImage.replace(/radial-gradient\((?:[^()]|\([^()]*\))*\)/g, (g) => {
          const px = [...g.matchAll(/\)\s+([\d.]+)px/g)].map((m) => Number(m[1]));
          return px.length && px.every((v) => v <= 6) ? "" : g;
        });
        const stops = [...img.matchAll(/(rgba?\([^)]+\)|#[0-9a-f]{3,8})/gi)].map((m) => parse(m[1])).filter((c) => c && c[3] > 0.05);
        // a thin stripe (a brush stroke under a button: background-size 100% 2px) is not what the words sit on
        const thin = cs.backgroundSize.split(",").every((z) => /\b\d{1,2}px\b/.test(z) && !/auto|cover|%\s+\d{3}/.test(z));
        if (thin) { /* ignore */ }
        else if (/url\(/.test(cs.backgroundImage) || (!stops.length && img.replace(/[\s,]/g, ""))) guess = true;
        else if (!stops.length) { /* only rivets */ }
        else {
          // colours weighted by how opaque they are, so a faint grain line does not darken a pale bark
          const wsum = stops.reduce((t, c) => t + c[3], 0);
          const avg = [0, 1, 2].map((i) => stops.reduce((t, c) => t + c[i] * c[3], 0) / wsum).concat(Math.max(...stops.map((c) => c[3])));
          layers.push(avg);
        }
      }
      if (c && c[3] > 0) layers.push(c);
      if (layers.length && layers[layers.length - 1][3] >= 0.95) break;
    }
    let col = root;
    for (const l of layers.reverse()) col = over(l, col);
    return { col, guess };
  };
  const opacityOf = (el) => { let o = 1; for (let n = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return o; };
  const sel = (el) => {
    const parts = [];
    for (let n = el; n && parts.length < 3 && n !== document.body; n = n.parentElement) {
      const cls = [...n.classList].filter((c) => !/^(lit|on|off|open|ready)$/.test(c)).slice(0, 2).join(".");
      parts.unshift(n.tagName.toLowerCase() + (cls ? "." + cls : ""));
      if (n.id) break;
    }
    return parts.join(" > ");
  };
  const visible = (el, r) => {
    if (r.width < 2 || r.height < 2) return false;
    if (r.bottom < 0 || r.top > document.documentElement.scrollHeight) return false;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") return false;
    if (el.closest("[hidden], [aria-hidden='true'], .gate, .site.gated, dialog:not([open]), .menu-panel:not(.open), svg, .sr-only, .visually-hidden, script, style, noscript")) return false;
    return opacityOf(el) > 0.05;
  };

  const out = { texts: [], ornaments: [] };
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    const s = t.textContent.replace(/\s+/g, " ").trim();
    if (s.length < 2 || !/\p{L}/u.test(s)) continue;
    const el = t.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    const range = document.createRange();
    range.selectNodeContents(t);
    const r = range.getBoundingClientRect();
    if (!visible(el, r) || el.closest(":disabled")) continue; // a control that cannot be used yet is exempt (WCAG 1.4.3)
    const cs = getComputedStyle(el);
    if (cs.webkitTextFillColor === "rgba(0, 0, 0, 0)" || cs.backgroundClip === "text") continue;
    const size = parseFloat(cs.fontSize);
    const weight = Number(cs.fontWeight) || 400;
    const color = parse(cs.color) || [0, 0, 0, 0];
    const { col, guess } = behind(el);
    const alpha = (color?.[3] ?? 1) * opacityOf(el);
    const shown = over([color[0], color[1], color[2], alpha], col);
    const block = el.closest("p, li, dd, blockquote, .story, .prose, .lede");
    const running = !!block && s.length > 60 && !/^(H\d|BUTTON|A|LABEL)$/.test(el.tagName);
    let chars = 0;
    if (running && block) {
      const bw = block.getBoundingClientRect().width;
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const avg = ctx.measureText("abcdefghijklmnopqrstuvwxyz ".repeat(2)).width / 54;
      chars = Math.round(bw / avg);
    }
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    out.texts.push({
      sel: sel(el), text: s.slice(0, 40), size, weight, running, chars,
      contrast: Math.round(ratio(shown, col) * 100) / 100, need: large ? 3 : 4.5, guess,
      box: [r.left, r.top + scrollY, r.width, r.height], fixed: !!el.closest('.tabbar, .nav, .gm'),
    });
  }
  // decorations: aria-hidden art and ::before/::after cannot be reached, so take the art elements that are laid out
  // on top (absolute or fixed) and not behind the text (negative z-index or earlier in a stacking order is hard to
  // know, so: drawn later in the document than the text, or fixed)
  for (const el of document.querySelectorAll("[aria-hidden='true']")) {
    const cs = getComputedStyle(el);
    if (!/absolute|fixed|sticky/.test(cs.position)) continue;
    if (Number(cs.zIndex) < 0) continue;
    if (el.closest(".backdrop, .world-backdrop, .daylight, .wt, .transition, .gate")) continue;
    // by design: the sign's marquee bulbs, the season's poster, a room seen behind a door's words (it has its own veil)
    if (el.matches(".sign-bulbs, .sp-art, .env-back, .door-pic") || el.closest(".gm")) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 6 || r.height < 6 || r.width * r.height > innerWidth * innerHeight * 0.6) continue;
    if (opacityOf(el) < 0.08) continue;
    // inside a fixed bar (the phone's tab bar) it moves with the bar: fixed too
    let fixed = cs.position === "fixed" || cs.position === "sticky";
    for (let a = el.parentElement; a && !fixed; a = a.parentElement) fixed = getComputedStyle(a).position === "fixed";
    out.ornaments.push({ sel: sel(el), fixed, box: [r.left, r.top + (fixed ? 0 : scrollY), r.width, r.height] });
  }
  return out;
}

const hit = (a, b) => {
  const x = Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]));
  const y = Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
  return (x * y) / (a[2] * a[3]);
};

const found = [];
const add = (kind, world, page, vp, sel, detail) => found.push({ kind, world, page, vp, sel, detail });

const browser = await chromium.launch();
for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const p = await ctx.newPage();
  await p.goto(BASE + "/");
  for (const world of WORLDS) {
    await p.evaluate((v) => localStorage.setItem("garnish:prefs:v1", JSON.stringify(v)), prefs(world));
    await ctx.addCookies([{ name: "garnish", value: `${world}.noir.tr.0`, url: BASE }]);
    for (const page of PAGES) {
      await p.goto(BASE + page, { waitUntil: "networkidle" });
      await p.waitForTimeout(400);
      await p.evaluate(() => document.querySelectorAll(".cb-spread, .cb-leaf").forEach((e) => e.classList.add("lit")));
      if (page === "/book") await p.waitForTimeout(1000); // the text comes up over 0.9 s
      const { texts, ornaments } = await p.evaluate(measure, vp.phone);
      for (const t of texts) {
        const floor = /nav\.tabbar/.test(t.sel) ? 11 : 12;
        if (t.size < floor - 0.01) add("type", world, page, vp.width, t.sel, `${t.size}px "${t.text}"`);
        else if (vp.phone && t.running && t.size < 14 - 0.01) add("type", world, page, vp.width, t.sel, `running text ${t.size}px "${t.text}"`);
        if (t.running && t.weight < 400 && t.size < 20) add("weight", world, page, vp.width, t.sel, `${t.weight} at ${t.size}px "${t.text}"`);
        if (t.contrast < t.need && !t.guess) add("contrast", world, page, vp.width, t.sel, `${t.contrast} < ${t.need} "${t.text}"`);
        else if (t.contrast < t.need && t.guess) add("contrast?", world, page, vp.width, t.sel, `${t.contrast} < ${t.need} over a picture "${t.text}"`);
        if (!vp.phone && t.running && t.chars > 80) add("measure", world, page, vp.width, t.sel, `${t.chars} characters a line`);
        for (const o of ornaments) {
          if (o.fixed || t.fixed) continue;
          if (hit(t.box, o.box) > 0.25) { add("ornament", world, page, vp.width, `${o.sel} over ${t.sel}`, `"${t.text}"`); break; }
        }
      }
    }
  }
  await ctx.close();
}
await browser.close();

const out = arg("--json");
if (out) writeFileSync(out, JSON.stringify(found, null, 1));
const kinds = [...new Set(found.map((f) => f.kind))];
for (const k of kinds) {
  const list = found.filter((f) => f.kind === k);
  const bySel = new Map();
  for (const f of list) {
    const key = f.sel;
    const e = bySel.get(key) || { n: 0, worlds: new Set(), pages: new Set(), vps: new Set(), ex: f.detail };
    e.n++; e.worlds.add(f.world); e.pages.add(f.page); e.vps.add(f.vp);
    bySel.set(key, e);
  }
  console.log(`\n${k}: ${list.length} in ${bySel.size} places`);
  for (const [s, e] of [...bySel].sort((a, b) => b[1].n - a[1].n).slice(0, 25)) {
    console.log(`  ${String(e.n).padStart(4)}  ${s}  [${[...e.pages].slice(0, 3).join(" ")}${e.pages.size > 3 ? " …" : ""} | ${e.worlds.size === WORLDS.length ? "all worlds" : [...e.worlds].join(",")} | ${[...e.vps].join("/")}]  ${e.ex}`);
  }
}
console.log(found.length ? `\n${found.length} finding(s).` : "\nNothing found.");
process.exit(found.length ? 1 : 0);
