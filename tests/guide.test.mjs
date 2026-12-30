// Rehberli Yapım (Guided Making, roadmap 1.3): the steps, the rounds, the jigger and the words,
// for every drink in every serving count the stepper allows.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { glassUrl } from "@/lib/stage/assets";
import { WORLD_IDS } from "@/lib/prefsCookie";
import { COCKTAILS } from "@/core/data/cocktails.ts";
import { ingredientById } from "@/core/data/ingredients.ts";
import { WORLDS } from "@/core/data/worlds.ts";
import { pour } from "@/core/zero.ts";
import { CAPACITY, CHEERS, GLASS_PREP, INTO, MAX_SERVINGS, fraction, guideSteps, measure, measureWords } from "@/lib/guide.ts";

const cat = (id) => ingredientById(id)?.category;
const drink = (id) => COCKTAILS.find((c) => c.id === id);
const steps = (id, n = 1) => guideSteps(drink(id), n, cat);
const kinds = (s) => s.map((x) => x.kind);
const isL = (x) => x && typeof x.tr === "string" && x.tr.length > 0 && typeof x.en === "string" && x.en.length > 0;

test("the jigger: whole big cups first, then the rest in the cup it fits", () => {
  assert.deepEqual(measure(30), { kind: "jigger", ml: 30, fills: [{ cup: 30, fill: 1, times: 1 }] });
  assert.deepEqual(measure(60), { kind: "jigger", ml: 60, fills: [{ cup: 60, fill: 1, times: 1 }] });
  assert.deepEqual(measure(15).fills, [{ cup: 30, fill: 0.5, times: 1 }]);
  assert.deepEqual(measure(45).fills, [{ cup: 60, fill: 0.75, times: 1 }]);
  assert.deepEqual(measure(90).fills, [{ cup: 60, fill: 1, times: 1 }, { cup: 30, fill: 1, times: 1 }]);
  assert.deepEqual(measure(180).fills, [{ cup: 60, fill: 1, times: 3 }]);
  assert.equal(measure(181).kind, "jug");
  for (let ml = 1; ml <= 180; ml += 2.5) {
    const m = measure(ml);
    const sum = m.fills.reduce((s, f) => s + f.cup * f.fill * f.times, 0);
    assert.ok(Math.abs(sum - m.ml) < 0.01, `${ml} ml measures ${sum}`);
    for (const f of m.fills) assert.ok(f.fill > 0 && f.fill <= 1);
  }
});

test("fractions the eye knows, and the ml line otherwise", () => {
  assert.equal(fraction(1), "1");
  assert.equal(fraction(0.5), "1/2");
  assert.equal(fraction(0.75), "3/4");
  assert.equal(fraction(2 / 3), "2/3");
  assert.equal(fraction(1 / 3), "1/3");
  assert.equal(fraction(0.25), "1/4");
  assert.equal(fraction(0.6), null);
  assert.equal(measureWords(measure(15)).tr, "Küçük kabı (30 ml) yarıya kadar doldur (15 ml).");
  assert.equal(measureWords(measure(120)).en, "Fill the big cup (60 ml) to the brim twice.");
  assert.equal(measureWords(measure(75)).tr, "Büyük kabı (60 ml) ağzına kadar doldur, sonra küçük kabı (30 ml) yarıya kadar doldur (15 ml).");
  assert.equal(measureWords({ kind: "dash", n: 2 }), null);
  assert.match(measureWords(measure(240)).tr, /Ölçü kabıyla 240 ml/);
});

test("the tools on the bar: every world its shaker, and a jigger that fills as a cone does", () => {
  const { v } = JSON.parse(readFileSync(new URL("../src/data/glass3d.json", import.meta.url), "utf8"));
  const pic = (n) => assert.ok(existsSync(new URL(`../public${glassUrl(n)}`, import.meta.url)), n);
  for (const k of ["jig30", "jig60", "jug", "mixing"]) {
    assert.ok(v[k].clear, k);
    pic(`${k}-shell`);
    pic(`${k}-fill`);
    const ml = v[k].p.map((r) => r[3]);
    assert.ok(ml.every((x, i) => !i || x >= ml[i - 1]), `${k} only rises`);
  }
  // half its volume sits above half its height
  for (const k of ["jig30", "jig60"]) assert.ok(v[k].p[20][3] < v[k].p[40][3] / 2, k);
  for (const w of WORLD_IDS) pic(`tin-${w}-shell`);
  pic("spoon");
});

test("a stirred drink: prep, pours, ice, stir, strain, garnish, serve", () => {
  const s = steps("negroni");
  assert.deepEqual(kinds(s), ["prep", "pour", "pour", "pour", "ice", "work", "strain", "garnish", "serve"]);
  assert.equal(s[0].glassPrep, "ice");
  assert.ok(s.filter((x) => x.kind === "pour").every((x) => x.into === "mixing"));
  assert.equal(s[5].method, "stir");
  assert.equal(s[5].seconds, 30);
});

test("rounds: a shaker holds two, a mixing glass four, the rest in the last round", () => {
  const sour = steps("whiskey-sour", 3);
  assert.equal(sour[0].rounds, 2);
  assert.equal(sour[0].perRound, CAPACITY.shaker);
  const rep = sour.find((x) => x.kind === "repeat");
  assert.equal(rep.rounds, 2);
  assert.equal(rep.last.servings, 1);
  assert.equal(rep.last.pours.find((p) => p.id === "bourbon").measure.ml, 60);
  assert.equal(sour.find((x) => x.kind === "pour" && x.id === "bourbon").measure.ml, 120);
  assert.ok(sour.find((x) => x.kind === "work" && x.dry), "a sour with egg white is dry-shaken first");

  const m6 = steps("martini", 6);
  assert.equal(m6[0].rounds, 2);
  assert.equal(m6[0].perRound, 4);
  assert.equal(m6.find((x) => x.kind === "repeat").last.servings, 2);
  const m4 = steps("martini", 4);
  assert.equal(m4.find((x) => x.kind === "repeat"), undefined);
  assert.equal(m4.find((x) => x.kind === "strain").into, 4);
});

test("a built drink: in its own glass, the handful first, sparkling last, glass by glass", () => {
  const s = steps("mojito", 2);
  const pours = s.filter((x) => x.kind === "pour");
  assert.equal(pours[0].measure.kind, "handful");
  assert.equal(pours.at(-1).measure.kind, "top");
  assert.ok(pours.every((p) => p.into === "glass" && p.perGlass));
  // the mint is pressed with the rum, lime and sugar before the ice; soda last, over it
  assert.ok(kinds(s).indexOf("ice") > s.findIndex((x) => x.kind === "pour" && x.id === "simple"));
  assert.ok(kinds(s).indexOf("ice") < s.findIndex((x) => x.kind === "pour" && x.measure.kind === "top"));
  // without a handful the ice goes in first (a highball)
  const gt = COCKTAILS.find((c) => c.method === "build" && c.ice !== "none" && c.parts.every((p) => p.ml !== 0));
  const g = guideSteps(gt, 1, cat);
  assert.ok(kinds(g).indexOf("ice") < kinds(g).indexOf("pour"), gt.id);
  assert.equal(s.find((x) => x.kind === "repeat").rounds, 2);
  assert.equal(s[0].glassPrep, "none");
  assert.equal(steps("mojito", 1).find((x) => x.kind === "repeat"), undefined);
});

test("hot drinks: in the glass for one, a pan for more", () => {
  const one = steps("sicak-sarap", 1);
  assert.equal(one[0].glassPrep, "warm");
  assert.ok(one.filter((x) => x.kind === "pour").every((x) => x.into === "glass"));
  assert.equal(one.at(-1).hot, true);
  const four = steps("sicak-sarap", 4);
  assert.ok(four.filter((x) => x.kind === "pour").every((x) => x.into === "pan"));
  assert.equal(four.find((x) => x.kind === "work").method, "heat");
  assert.equal(four.find((x) => x.kind === "repeat"), undefined);
  assert.equal(four.find((x) => x.kind === "ice"), undefined);
});

test("frozen and sparkling: blended over no ice, topped after the strain", () => {
  const p = steps("pina-colada", 5);
  assert.equal(p.find((x) => x.kind === "ice").into, "blender");
  assert.equal(p.find((x) => x.kind === "strain").blend, true);
  const f = steps("french-75");
  assert.ok(kinds(f).indexOf("strain") < f.findIndex((x) => x.kind === "pour" && x.measure.kind === "top"));
  assert.equal(f[0].glassPrep, "chill");
});

test("every drink, original and 0%, for 1 to 12: well-formed steps, nothing lost, nothing NaN", () => {
  for (const c of COCKTAILS) {
    for (const zero of [false, true]) {
      const d = pour(c, zero).c;
      for (let n = 1; n <= MAX_SERVINGS; n++) {
        const s = guideSteps(d, n, cat);
        const where = `${d.id}${zero ? " 0%" : ""} ×${n}`;
        assert.equal(s[0].kind, "prep", where);
        assert.equal(s.at(-1).kind, "serve", where);
        assert.equal(s.at(-2).kind, "garnish", where);
        assert.ok(s[0].tools.every(isL), where);
        // every part is poured once, in the order of rounds and with its own amount
        const poured = s.filter((x) => x.kind === "pour").map((x) => x.id).sort();
        assert.deepEqual(poured, d.parts.map((p) => p.id).sort(), where);
        const { rounds, perRound } = s[0];
        const rep = s.find((x) => x.kind === "repeat");
        const last = rep?.last?.servings ?? perRound;
        assert.equal(perRound * (rounds - 1) + last, n, where);
        if (rounds > 1) assert.ok(rep, where);
        for (const x of s) {
          if (x.kind === "work") {
            assert.ok(isL(x.what) && isL(x.how), where);
            assert.ok(Number.isFinite(x.seconds) && x.seconds >= 0, where);
          }
          if (x.kind === "pour") {
            const m = x.measure;
            assert.ok(INTO[x.into], where);
            if ("ml" in m) assert.ok(Number.isFinite(m.ml) && m.ml >= 0, `${where} ${x.id}`);
            if (m.kind === "jigger") assert.ok(isL(measureWords(m)), where);
          }
          if (x.kind === "strain") assert.ok(x.into >= 1, where);
        }
      }
    }
  }
});

test("the words: every glass preparation and every world's toast", () => {
  for (const k of ["chill", "warm", "ice"]) assert.ok(isL(GLASS_PREP[k]));
  assert.equal(GLASS_PREP.none, null);
  for (const w of WORLDS) assert.ok(CHEERS[w.id], w.id);
});
