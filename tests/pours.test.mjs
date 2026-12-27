import assert from "node:assert/strict";
import test from "node:test";
import { POURS, DISHES, HOUSE, pourById, minutesTo } from "../src/data/pours.ts";
import { COCKTAILS } from "../src/core/data/cocktails.ts";
import { isZeroCocktail } from "../src/core/zero.ts";
import { readFileSync } from "node:fs";
import { GLASS_LABEL } from "../src/lib/ui.ts";
import { WORLD_IDS } from "../src/lib/prefsCookie.ts";
const DRINK = JSON.parse(readFileSync(new URL("../src/data/scene3d.json", import.meta.url), "utf8")).d;
const drink = (id) => COCKTAILS.find((c) => c.id === id);

test("every style is whole: words, a picture, a glass, real recipes", () => {
  assert.equal(new Set(POURS.map((p) => p.id)).size, POURS.length);
  for (const p of POURS) {
    for (const k of ["name", "ask", "taste", "serve"]) assert.ok(p[k].tr.trim() && p[k].en.trim(), `${p.id}.${k}`);
    assert.ok(DRINK[`pour-${p.id}`], `${p.id} has no picture`);
    assert.ok(GLASS_LABEL[p.glass], p.id);
    assert.ok(p.temp[0] < p.temp[1], p.id);
    for (const d of p.drinks) assert.ok(drink(d), `${p.id}: no recipe "${d}"`);
  }
});

test("every dish leads to a wine, a beer, a drink and an alcohol-free one", () => {
  for (const d of DISHES) {
    assert.equal(pourById(d.wine)?.kind, "wine", d.id);
    assert.equal(pourById(d.beer)?.kind, "beer", d.id);
    assert.ok(drink(d.drink) && !isZeroCocktail(drink(d.drink)), `${d.id}: ${d.drink}`);
    assert.ok(drink(d.zero) && isZeroCocktail(drink(d.zero)), `${d.id}: ${d.zero}`);
  }
});

test("every world has its own pour, no two the same", () => {
  assert.deepEqual(Object.keys(HOUSE).sort(), [...WORLD_IDS].sort());
  for (const h of Object.values(HOUSE)) assert.ok(pourById(h.pour));
  assert.equal(new Set(Object.values(HOUSE).map((h) => h.pour)).size, 9);
});

test("cooling a bottle: near the usual kitchen measures, and honest when it cannot be done", () => {
  const near = (x, lo, hi) => assert.ok(x >= lo && x <= hi, `${x} not in ${lo}–${hi}`);
  near(minutesTo(22, 9, "fridge"), 120, 180);
  near(minutesTo(22, 8, "ice"), 15, 25);
  near(minutesTo(22, 8, "freezer"), 30, 50);
  assert.equal(minutesTo(22, 4, "fridge"), null);
  assert.equal(minutesTo(8, 16, "fridge"), 0);
  assert.ok(minutesTo(28, 8, "ice") > minutesTo(22, 8, "ice"));
});
