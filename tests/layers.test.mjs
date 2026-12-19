// The shot bar (roadmap 1.8): the density model, the pour order, the verdicts, the shots
// themselves and the guide's layered steps.
import { test } from "node:test";
import assert from "node:assert/strict";
import { densityOf, planLayers, holdFor, canLayer, layersOf, layerBands } from "../src/core/layers.ts";
import { COCKTAILS, GARNISHES } from "../src/core/data/cocktails.ts";
import { SHOTS } from "../src/core/data/shots.ts";
import { checkCocktail } from "../src/core/check.ts";
import { ingredientById } from "../src/core/data/ingredients.ts";
import { pour, isZeroCocktail } from "../src/core/zero.ts";
import { guideSteps } from "../src/lib/guide.ts";
import { JA } from "../src/data/ja.ts";

const cat = (id) => ingredientById(id)?.category;

test("density: alcohol makes a liquid lighter, sugar heavier, cream carries its measured value", () => {
  assert.ok(Math.abs(densityOf("vodka") - 0.948) < 0.002, "40% spirit ≈ 0.948");
  assert.ok(densityOf("absinthe") < densityOf("vodka"), "stronger is lighter");
  assert.ok(densityOf("simple") > 1.2, "rich syrup is heavy");
  assert.ok(densityOf("grenadine") > densityOf("creme-de-menthe"), "syrup under liqueur");
  assert.equal(densityOf("cream"), 0.994);
  assert.equal(densityOf("baileys"), 1.07);
  assert.equal(densityOf("no-such-thing"), undefined);
  // what bartenders pour: coffee liqueur under Irish cream under orange liqueur
  assert.ok(densityOf("coffee-liqueur") > densityOf("baileys") && densityOf("baileys") > densityOf("cointreau"));
});

test("the verdict steps and what can be a layer", () => {
  assert.equal(holdFor(0.05), "easy");
  assert.equal(holdFor(0.025), "spoon");
  assert.equal(holdFor(0.012), "risky");
  assert.equal(holdFor(0.004), "mixes");
  assert.equal(canLayer("cointreau"), true);
  for (const id of ["soda", "champagne", "egg-white", "mint", "nothing"]) assert.equal(canLayer(id), false, id);
});

test("planLayers orders heaviest first, judges every boundary, keeps drops and warns", () => {
  const p = planLayers([{ id: "cointreau", ml: 15 }, { id: "coffee-liqueur", ml: 15 }, { id: "baileys", ml: 15 }]);
  assert.deepEqual(p.order.map((x) => x.id), ["coffee-liqueur", "baileys", "cointreau"]);
  assert.equal(p.reordered, true);
  assert.equal(p.boundaries.length, 2);
  assert.equal(p.boundaries[0].lower, "coffee-liqueur");
  assert.equal(p.hold, "spoon", "the weakest boundary decides");
  assert.equal(p.ml, 45);

  const same = planLayers([{ id: "cacao-blanc", ml: 15 }, { id: "creme-de-menthe", ml: 15 }]);
  assert.equal(same.hold, "mixes");

  const drops = planLayers([{ id: "grenadine", ml: 15 }, { id: "vodka", ml: 25 }, { id: "chili-tincture", ml: 1 }]);
  assert.deepEqual(drops.drops, ["chili-tincture"]);
  assert.equal(drops.order.length, 2);
  assert.equal(drops.reordered, false);

  assert.ok(planLayers([{ id: "cream", ml: 15 }, { id: "lemon", ml: 15 }]).warnings.includes("curdle"));
  const fizz = planLayers([{ id: "grenadine", ml: 15 }, { id: "soda", ml: 15 }]);
  assert.ok(fizz.warnings.includes("fizz"));
  assert.ok(planLayers([{ id: "mint", ml: 0 }, { id: "grenadine", ml: 15 }]).warnings.includes("not-a-layer"));
  assert.equal(planLayers([]).hold, "easy");
});

test("the shots: about two dozen, brand-free, in shot glasses, a Japanese name each, and they pass the check", () => {
  assert.ok(SHOTS.length >= 20 && SHOTS.length <= 30, `${SHOTS.length} shots`);
  const ids = new Set(COCKTAILS.map((c) => c.id));
  for (const c of SHOTS) {
    assert.equal(c.glass, "shot", c.id);
    assert.equal(c.world, "all", c.id);
    assert.ok(JA[c.id], `${c.id} needs a Japanese name`);
    const errors = checkCocktail(c, ids, GARNISHES).filter((f) => f.level === "error");
    assert.deepEqual(errors, [], c.id);
  }
  assert.ok(SHOTS.filter(isZeroCocktail).length >= 3, "alcohol-free shots");
  assert.ok(SHOTS.filter((c) => c.method === "layer").length >= 8, "layered shots");
});

test("every layered drink is written in the order it is poured and holds", () => {
  for (const c of COCKTAILS.filter((x) => x.method === "layer")) {
    const p = planLayers(c.parts);
    assert.equal(p.reordered, false, c.id);
    assert.notEqual(p.hold, "mixes", c.id);
    assert.deepEqual(p.warnings, [], c.id);
  }
});

test("the check refuses a layered drink out of order", () => {
  const b52 = SHOTS.find((c) => c.id === "b-52");
  const wrong = { ...b52, id: "b-52-wrong", parts: [...b52.parts].reverse() };
  const f = checkCocktail(wrong, new Set(), GARNISHES);
  assert.ok(f.some((x) => x.level === "error" && x.rule === "layer"), JSON.stringify(f));
});

test("the glass's bands: bottom first, each as tall as its share", () => {
  const b52 = SHOTS.find((c) => c.id === "b-52");
  const layers = layersOf(b52);
  assert.equal(layers.length, 3);
  assert.equal(layers[0].color, ingredientById("coffee-liqueur").color);
  assert.equal(layersOf(SHOTS.find((c) => c.id === "kamikaze")), undefined, "only layered drinks have bands");
  const bands = layerBands([{ color: "a", ml: 10 }, { color: "b", ml: 30 }], 80, 120);
  assert.equal(bands[0].y + bands[0].h, 120, "the first band sits on the bottom");
  assert.equal(bands[1].y, 80, "the last band reaches the top");
  assert.equal(bands[1].h, 30);
  // the 0% version's stand-ins settle in their own order
  const zero = pour(SHOTS.find((c) => c.id === "irish-flag"), true).c;
  const z = layersOf(zero, zero.parts);
  assert.ok(z.length >= 3);
});

test("the guide pours a layered drink heaviest first, numbered, into a chilled glass, with no ice", () => {
  for (const c of COCKTAILS.filter((x) => x.method === "layer")) {
    for (const zero of [false, true]) {
      const d = pour(c, zero).c;
      const s = guideSteps(d, 2, cat);
      assert.equal(s[0].glassPrep, "chill", d.id);
      assert.ok(!s.some((x) => x.kind === "ice" || x.kind === "strain"), d.id);
      const numbered = s.filter((x) => x.kind === "pour" && x.layer);
      const order = planLayers(d.parts).order.map((x) => x.id);
      assert.deepEqual(numbered.map((x) => x.id), order, d.id);
      assert.deepEqual(numbered.map((x) => x.layer), order.map((_, i) => i + 1), d.id);
    }
  }
});
