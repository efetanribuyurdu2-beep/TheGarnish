// The tools built on the drink maths, tested on their own (roadmap 0.6): the party
// planner, "why it works", the Atelier's "Şansına" draw, the hour of the day, the
// script echoes, the PDF writer behind "PDF menü indir", and the small helpers.
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { deflateSync } from "node:zlib";
import { COCKTAILS, GARNISHES } from "../src/data/cocktails.ts";
import { INGREDIENTS, ingredientById } from "../src/data/ingredients.ts";
import { WORLDS } from "../src/data/worlds.ts";
import { analyse } from "../src/lib/balance.ts";
import { batchFor, DEFAULT_PARTY, drinksFor, garnishesFor, iceFor, servingsFor, shoppingList } from "../src/lib/party.ts";
import { explain, ROLE_LABEL } from "../src/lib/why.ts";
import { drawCocktail } from "../src/lib/randomizer.ts";
import { GREETING, HOUR_LINE, PHASE_BOOT, phaseOf } from "../src/lib/daytime.ts";
import { echo, hasEcho } from "../src/lib/scripts.ts";
import { decodePng, imagesToPdf } from "../src/lib/pdf.ts";
import { cos, sin } from "../src/lib/trig.ts";
import { formatAmount, GLASS_LABEL, ICE_LABEL, isHot, METHOD_STEPS, nameLang, stepsFor, WORLD_VESSELS } from "../src/lib/ui.ts";
import { isAlcoholic } from "../src/lib/zero.ts";

const drink = (id) => COCKTAILS.find((c) => c.id === id);

// ── party planner
test("party: two drinks a guest in the first hour, one an hour after, split over the menu", () => {
  assert.equal(drinksFor(8, 3), 32);
  assert.equal(drinksFor(10, 1), 20);
  assert.equal(drinksFor(4, 0), 8, "no hours still pours the first round");
  assert.deepEqual(servingsFor({ ...DEFAULT_PARTY, drinks: [] }), []);
  assert.deepEqual(servingsFor({ guests: 8, hours: 3, drinks: [{ id: "a" }, { id: "b" }] }), [16, 16]);
  // a hand-set count is kept, the rest share what is left
  assert.deepEqual(servingsFor({ guests: 8, hours: 3, drinks: [{ id: "a", n: 20 }, { id: "b" }, { id: "c" }] }), [20, 6, 6]);
  // asking for more than the total still leaves one of each
  assert.deepEqual(servingsFor({ guests: 2, hours: 1, drinks: [{ id: "a", n: 50 }, { id: "b" }] }), [50, 1]);
});

test("party: a stirred drink is batched with its melt water, a shaken one keeps its citrus fresh", () => {
  const negroni = batchFor(drink("negroni"), 10, false);
  assert.equal(negroni.method, "stir");
  assert.ok(negroni.water > 0, "stirred batches are pre-diluted");
  const perGlass = negroni.lines.reduce((s, l) => s + l.perGlass, 0);
  assert.ok(negroni.pourMl > perGlass, "each glass pours the spirits plus their water");
  assert.equal(negroni.bottle, negroni.pourMl * 10);
  assert.equal(negroni.bottles, Math.ceil(negroni.bottle / 1000));

  const daiquiri = batchFor(drink("daiquiri"), 12, false);
  assert.equal(daiquiri.water, 0, "shaken drinks get their water in the shaker");
  assert.ok(daiquiri.lines.some((l) => l.role === "fresh" && l.ing.category === "citrus"));
  for (const l of daiquiri.lines) assert.equal(l.total, l.perGlass * 12);

  // bubbles go in at serving, never in the bottle
  const spritz = batchFor(drink("aperol-spritz"), 6, false);
  const top = spritz.lines.filter((l) => l.role === "top");
  assert.ok(top.length > 0, "a spritz is topped");
  assert.equal(spritz.pourMl, spritz.lines.filter((l) => l.role === "batch" || l.role === "fresh").reduce((s, l) => s + l.perGlass, 0));
});

test("party: every drink batches, and its 0% batch has no alcohol", () => {
  for (const c of COCKTAILS) {
    const b = batchFor(c, 8, true);
    assert.ok(b.lines.length > 0, c.id);
    assert.ok(Number.isFinite(b.bottle) && b.bottle >= 0, `${c.id}: bottle ${b.bottle}`);
    assert.ok(b.lines.every((l) => !isAlcoholic(l.ing.id)), `${c.id}: alcohol in the 0% batch`);
  }
});

test("party: the shopping list adds 10%, buys fruit by the piece and bottles by size", () => {
  const batches = [batchFor(drink("daiquiri"), 10, false), batchFor(drink("whiskey-sour"), 10, false)];
  const list = shoppingList(batches);
  const ids = list.map((s) => s.ing.id);
  assert.equal(new Set(ids).size, ids.length, "one line per ingredient");
  for (const s of list) {
    const total = batches.flatMap((b) => b.lines).filter((l) => l.ing.id === s.ing.id).reduce((t, l) => t + l.total, 0);
    assert.ok(Math.abs(s.ml - total * 1.1) < 1e-6, `${s.ing.id}: ${s.ml} vs ${total} × 1.1`);
    assert.ok(s.amount.tr && s.amount.en, `${s.ing.id}: how to buy it`);
  }
  // spirits first
  assert.equal(list[0].ing.category, "spirit");
  const lime = list.find((s) => s.ing.id === "lime");
  if (lime) assert.match(lime.amount.en, /^\d+ limes \(≈ \d+ ml juice\)$/);
  const rum = list.find((s) => s.ing.category === "spirit");
  assert.match(rum.amount.en, /bottles? \(70 cl\)/);
});

test("party: ice for the glasses, the shakers and the bucket; garnishes counted", () => {
  const b = [batchFor(drink("old-fashioned"), 10, false), batchFor(drink("daiquiri"), 10, false)];
  const ice = iceFor(b, 10);
  assert.ok(ice.kg >= 3, `${ice.kg} kg`);
  assert.equal(ice.bags, Math.ceil(ice.kg / 2));
  assert.equal(ice.spheres, drink("old-fashioned").ice === "sphere" ? 10 : 0);
  const g = garnishesFor(b);
  assert.equal(g.reduce((s, x) => s + x.count, 0), 20);
  for (const x of g) assert.ok(x.name.tr && x.name.en);
});

// ── why it works
test("why: every drink explains itself in both languages, its roles adding up", () => {
  for (const c of COCKTAILS) {
    const a = analyse(c.parts, c.method);
    const { segments, points } = explain(c, a);
    assert.ok(segments.length > 0, c.id);
    for (const s of segments) {
      assert.ok(ROLE_LABEL[s.role], `${c.id}: role ${s.role}`);
      assert.ok(s.ml > 0 || s.role === "length" || s.role === "texture", `${c.id}: ${s.role} has no volume`);
    }
    assert.equal(new Set(segments.map((s) => s.role)).size, segments.length, `${c.id}: a role twice`);
    assert.ok(points.length >= 3, `${c.id}: ${points.length} points`);
    for (const p of points) assert.ok(p.tr && p.en && !/NaN|undefined|Infinity/.test(p.tr + p.en), `${c.id}: ${p.en}`);
  }
  // a classic sour sits on the golden line, a martini has a base and a modifier
  const daiq = drink("daiquiri");
  assert.ok(explain(daiq, analyse(daiq.parts, daiq.method)).points.some((p) => /golden line|above the classic|only/.test(p.en)));
  const martini = explain(drink("martini"), analyse(drink("martini").parts, "stir")).segments.map((s) => s.role);
  assert.ok(martini.includes("base") && martini.includes("modifier"));
});

// ── the Atelier's draw
function seeded(seed) {
  // mulberry32: the same draws on every run
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("Şansına: 900 draws in every world give real bottles, glasses, garnishes and a drink that holds together", (t) => {
  const random = Math.random;
  Math.random = seeded(2026);
  t.after(() => (Math.random = random));
  const roots = new Set();
  for (const w of WORLDS) {
    for (let i = 0; i < 100; i++) {
      const zero = i % 4 === 0;
      const d = drawCocktail(w.id, i % 2 ? ["gin", "lemon"] : [], zero);
      roots.add(d.root);
      assert.ok(d.parts.length >= 2, `${w.id}: ${d.parts.length} parts`);
      assert.equal(new Set(d.parts.map((p) => p.id)).size, d.parts.length, `${w.id}: a bottle twice`);
      for (const p of d.parts) {
        assert.ok(ingredientById(p.id), `${w.id}: "${p.id}" is not in the cellar`);
        // 0 ml is "a handful" (crème de menthe's 0% stand-in brings mint)
        assert.ok((p.ml > 0 || ["mint", "basil"].includes(p.id)) && p.ml <= 150, `${w.id}: ${p.id} ${p.ml} ml`);
      }
      assert.ok(GLASS_LABEL[d.glass], `${w.id}: glass "${d.glass}"`);
      assert.ok(ICE_LABEL[d.ice], `${w.id}: ice "${d.ice}"`);
      assert.ok(GARNISHES[d.garnish], `${w.id}: garnish "${d.garnish}"`);
      assert.ok(METHOD_STEPS[d.method], `${w.id}: method "${d.method}"`);
      assert.ok(d.name.tr && d.name.en);
      const a = analyse(d.parts, d.method);
      assert.ok(a.finalVolume > 40 && a.finalVolume < 400, `${w.id}: ${a.finalVolume} ml`);
      if (zero) assert.ok(a.abv < 0.005, `${w.id}: a 0% draw at ${a.abv}`);
      else assert.ok(a.abv > 0.04 && a.abv < 0.4, `${w.id}: ${a.abv}`);
    }
  }
  assert.equal(roots.size, 6, "every family comes up");
});

// ── the hour of the day
test("daytime: the boot script and phaseOf agree on every hour, and every world has a line for each", () => {
  for (let hour = 0; hour < 24; hour++) {
    const h = { dataset: {} };
    const RealDate = Date;
    const ctx = { h, Date: class extends RealDate { getHours() { return hour; } } };
    vm.runInNewContext(PHASE_BOOT, ctx);
    assert.equal(h.dataset.time, phaseOf(hour), `hour ${hour}`);
  }
  assert.equal(phaseOf(5), "dawn");
  assert.equal(phaseOf(9), "day");
  assert.equal(phaseOf(17), "dusk");
  assert.equal(phaseOf(21), "night");
  assert.equal(phaseOf(4), "night");
  for (const p of ["dawn", "day", "dusk", "night"]) {
    assert.ok(GREETING[p].tr && GREETING[p].en);
    for (const w of WORLDS) assert.ok(HOUR_LINE[w.id]?.[p]?.tr && HOUR_LINE[w.id][p].en, `${w.id} ${p}`);
  }
});

// ── script echoes
test("echoes: runes, Orkhon right to left and Greek capitals; other worlds have none", () => {
  assert.ok(hasEcho("boreal") && hasEcho("anatolia") && hasEcho("riviera"));
  assert.ok(!hasEcho("maison"));
  assert.equal(echo("maison", "Kokteyl"), null);
  assert.deepEqual(echo("boreal", "Gin"), { text: "ᚷᛁᚾ", rtl: false });
  assert.equal(echo("riviera", "Şerefe").text, "ΣΕΡΕΦΕ");
  assert.equal(echo("riviera", "İki kadeh").text, "ΙΚΙ · ΚΑΔΕΧ");
  const ork = echo("anatolia", "Rakı");
  assert.equal(ork.rtl, true);
  assert.equal([...ork.text].length, 4);
  // digits and punctuation fall away, nothing undefined slips in
  for (const w of ["boreal", "anatolia", "riviera"]) assert.ok(!/undefined/.test(echo(w, "No. 1 — Bee's Knees!").text));
});

// ── the PDF writer
function crc32(buf) {
  let c = ~0;
  for (const b of buf) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}
function chunk(kind, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(kind, "latin1"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
/** A PNG whose rows use each of the five filters (none, sub, up, average, Paeth). */
function png(width, height, bpp, pixel) {
  const stride = width * bpp;
  const rows = [];
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const cur = Buffer.alloc(stride);
    for (let x = 0; x < width; x++) pixel(x, y).slice(0, bpp).forEach((v, i) => (cur[x * bpp + i] = v));
    const f = y % 5;
    const out = Buffer.alloc(stride);
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      const p = a + b - c;
      const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const pred = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f];
      out[i] = (cur[i] - pred) & 255;
    }
    rows.push(Buffer.from([f]), out);
    prev = cur;
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = bpp === 4 ? 6 : 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(Buffer.concat(rows))), chunk("IEND", Buffer.alloc(0))]);
}

test("pdf: PNGs with every filter decode to the right pixels, RGB and RGBA", () => {
  const pixel = (x, y) => [(x * 37 + y * 11) & 255, (x * 5 + y * 71) & 255, (x * y) & 255, 255];
  for (const bpp of [3, 4]) {
    const r = decodePng(png(13, 10, bpp, pixel));
    assert.equal(r.width, 13);
    assert.equal(r.height, 10);
    assert.equal(r.rgb.length, 13 * 10 * 3);
    for (let y = 0; y < 10; y++)
      for (let x = 0; x < 13; x++) assert.deepEqual([...r.rgb.subarray((y * 13 + x) * 3, (y * 13 + x) * 3 + 3)], pixel(x, y).slice(0, 3), `${bpp}: ${x},${y}`);
  }
  const grey = Buffer.concat([png(2, 2, 3, () => [0, 0, 0])]);
  grey[8 + 8 + 9] = 0; // colour type 0 (greyscale) is not what next/og makes
  assert.throws(() => decodePng(grey), /unsupported PNG/);
});

test("pdf: one A4 page per image, a cross-reference table that points at every object", () => {
  const page = decodePng(png(4, 6, 3, (x, y) => [x * 60, y * 40, 200]));
  const pdf = imagesToPdf([page, page], "Le Grand Bar · Menü (Şerefe)");
  const text = pdf.toString("latin1");
  assert.ok(text.startsWith("%PDF-1.4"));
  assert.ok(text.trimEnd().endsWith("%%EOF"));
  assert.match(text, /\/Type \/Pages \/Kids \[4 0 R 7 0 R\] \/Count 2/);
  assert.match(text, /\/Title \(Le Grand Bar  Men \\\(erefe\\\)\)/, "the title is escaped and kept to ASCII");
  const start = Number(text.match(/startxref\n(\d+)/)[1]);
  assert.ok(text.slice(start).startsWith("xref\n0 10\n"));
  const offsets = [...text.slice(start).matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]));
  assert.equal(offsets.length, 9);
  offsets.forEach((o, i) => assert.ok(text.slice(o).startsWith(`${i + 1} 0 obj\n`), `object ${i + 1} at ${o}`));
});

// ── small helpers
test("trig: rounded to six places, so the server and the browser draw the same SVG", () => {
  assert.equal(sin(0), 0);
  assert.equal(cos(0), 1);
  assert.equal(sin(Math.PI / 6), 0.5);
  assert.equal(cos(Math.PI / 3), 0.5);
  for (let a = -7; a < 7; a += 0.37) {
    assert.ok(Math.abs(sin(a) - Math.sin(a)) <= 5e-7);
    assert.equal(String(cos(a)).replace(/^-?\d\.?/, "").length <= 6, true);
  }
});

test("ui: amounts, hot drinks, steps and names", () => {
  assert.equal(formatAmount(0, "tr"), "bir avuç");
  assert.equal(formatAmount(0, "en"), "a handful");
  assert.equal(formatAmount(2, "en", false, "bitters"), "2 dashes");
  assert.equal(formatAmount(1, "en", false, "bitters"), "1 dash");
  assert.equal(formatAmount(3, "tr", false, "syrup"), "3 dash");
  assert.equal(formatAmount(2.5, "en", false, "citrus"), "2.5 ml", "a little citrus is still measured");
  assert.equal(formatAmount(22.5, "tr"), "22.5 ml");
  assert.equal(formatAmount(100, "en", true), "top 100 ml");
  assert.equal(formatAmount(100, "tr", true), "100 ml (üzerine)");
  assert.ok(isHot({ glass: "toddy" }) && isHot({ glass: "wine", hot: true }) && !isHot({ glass: "coupe" }));
  assert.notDeepEqual(stepsFor({ method: "stir", ice: "none", glass: "toddy" }, "en"), METHOD_STEPS.stir.en, "hot drinks get warm-glass steps");
  assert.notDeepEqual(stepsFor({ method: "build", ice: "none", glass: "flute" }, "en"), METHOD_STEPS.build.en, "built drinks without ice get a chilled glass");
  assert.deepEqual(stepsFor({ method: "shake", ice: "none", glass: "coupe" }, "tr"), METHOD_STEPS.shake.tr);
  assert.deepEqual(stepsFor({ method: "nope", ice: "cube", glass: "rocks" }, "en"), METHOD_STEPS.build.en);
  for (const c of COCKTAILS) {
    assert.ok(stepsFor(c, "tr").length > 0 && stepsFor(c, "en").length === stepsFor(c, "tr").length, c.id);
    assert.ok(GLASS_LABEL[c.glass], `${c.id}: glass ${c.glass}`);
  }
  for (const w of WORLDS) for (const g of WORLD_VESSELS[w.id]) assert.ok(GLASS_LABEL[g], `${w.id}: vessel ${g}`);
  assert.equal(nameLang({ tr: "Negroni", en: "Negroni" }), "en");
  assert.equal(nameLang({ tr: "Aslan Sütü", en: "Lion's Milk" }), undefined);
  assert.ok(INGREDIENTS.length >= 200);
});
