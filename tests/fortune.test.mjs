import { test } from "node:test";
import assert from "node:assert/strict";
import { allCocktails } from "@/lib/catalog";
import { LINE, OPENER, QUESTIONS, readFortune } from "@/lib/fortune";
import { isZeroCocktail } from "@/core/zero";
import { isHot } from "@/lib/ui";

const WORLDS = Object.keys(OPENER);
const combos = [];
for (const a of QUESTIONS[0].options) for (const b of QUESTIONS[1].options) for (const c of QUESTIONS[2].options) combos.push([a.id, b.id, c.id]);

test("every question and answer, opener and line speaks both languages", () => {
  for (const q of QUESTIONS) {
    assert.ok(q.ask.tr && q.ask.en);
    for (const o of q.options) assert.ok(o.name.tr && o.name.en, o.id);
  }
  for (const l of [...Object.values(OPENER), ...Object.values(LINE)]) assert.ok(l.tr && l.en);
  assert.equal(WORLDS.length, 9);
});

test("every answer reads a drink, the same one each time, and the other cards hold two more", () => {
  for (const world of WORLDS) {
    const list = allCocktails(world, []);
    for (const a of combos) {
      const r = readFortune(list, a, world, "yilbasi");
      assert.ok(r, a.join("."));
      assert.equal(readFortune(list, a, world, "yilbasi").drink.id, r.drink.id);
      assert.equal(r.others.length, 2);
      assert.ok(!r.others.some((c) => c.id === r.drink.id));
    }
  }
});

test("the cards vary, and no drink takes over", () => {
  const list = allCocktails("maison", []);
  const seen = new Map();
  for (const a of combos) {
    const id = readFortune(list, a, "maison", "yilbasi").drink.id;
    seen.set(id, (seen.get(id) ?? 0) + 1);
  }
  assert.ok(seen.size >= 25, `${seen.size} drinks`);
  assert.ok(Math.max(...seen.values()) <= 6, JSON.stringify([...seen]));
});

test("hot drinks only on a warm evening, season drinks only in season, never the visitor's own", () => {
  const mine = { ...allCocktails("maison", [])[0], id: "my-1", author: "me" };
  const list = [...allCocktails("maison", []), mine];
  for (const a of combos) {
    const r = readFortune(list, a, "maison", undefined);
    assert.notEqual(r.drink.id, "my-1");
    assert.ok(!r.drink.season, `${r.drink.id} out of season`);
    if (a[0] !== "snow") assert.ok(!isHot(r.drink), `${r.drink.id} on a ${a[0]} evening`);
  }
});

test("0% brings the alcohol-free drinks forward", () => {
  const list = allCocktails("maison", []);
  const share = (zero) => combos.filter((a) => isZeroCocktail(readFortune(list, a, "maison", "yilbasi", zero).drink)).length;
  assert.ok(share(true) > share(false) * 2, `${share(true)} vs ${share(false)}`);
});

test("half an answer reads nothing", () => {
  assert.equal(readFortune(allCocktails("maison", []), ["terrace", "lemon"], "maison"), null);
  assert.equal(readFortune(allCocktails("maison", []), ["terrace", "lemon", "nope"], "maison"), null);
});
