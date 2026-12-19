// Barım 2.0 (roadmap 1.6): what a shelf makes, the next bottle, the shopping list, the quick
// shelves, and recipes read in ml, oz or cl (also in the preferences cookie).
import { test } from "node:test";
import assert from "node:assert/strict";
import { COCKTAILS } from "@/core/data/cocktails.ts";
import { ingredientById } from "@/core/data/ingredients.ts";
import { allCocktails } from "@/lib/catalog.ts";
import { SHELVES, addToList, bestPair, cleanShopping, isBottle, listText, needsOf, nextBottles, opens, shopOrder } from "@/lib/bar.ts";
import { OZ, cupLabel, inUnit, ounces, qty, quarters } from "@/lib/units.ts";
import { formatAmount } from "@/lib/ui.ts";
import { decodeShown, encodeShown } from "@/lib/prefsCookie.ts";

const list = allCocktails("maison", []);
const find = (id) => COCKTAILS.find((c) => c.id === id);

test("a drink needs what the shelf lacks, in the version poured", () => {
  const negroni = find("negroni");
  const [row] = needsOf([negroni], ["gin", "campari"], false);
  assert.deepEqual(row.need, ["sweet-vermouth"]);
  assert.deepEqual(needsOf([negroni], ["gin", "campari", "sweet-vermouth"], false)[0].need, []);
  // 0%: the stand-ins are what it needs
  const zero = needsOf([negroni], ["gin", "campari", "sweet-vermouth"], true)[0].need;
  assert.ok(zero.length > 0 && zero.every((id) => ingredientById(id)?.zero || !["gin", "campari", "sweet-vermouth"].includes(id)), zero.join());
});

test("the next bottle is the one that completes most drinks, and the kitchen is ranked apart", () => {
  const shelf = [...SHELVES.find((s) => s.id === "kitchen").ids, "campari", "sweet-vermouth"];
  const rows = needsOf(list, shelf, false);
  const bottles = nextBottles(rows, "bottle");
  assert.ok(bottles.length > 10);
  assert.ok(bottles.every((b) => isBottle(b.id)), "bottles only");
  assert.ok(nextBottles(rows, "kitchen").every((b) => !isBottle(b.id)), "the kitchen only");
  const gin = bottles.find((b) => b.id === "gin");
  assert.ok(gin.unlocks.some((c) => c.id === "negroni"), "gin completes the Negroni");
  for (let i = 1; i < bottles.length; i++) assert.ok(bottles[i - 1].score >= bottles[i].score, "best first");
  for (const b of bottles) {
    for (const c of b.unlocks) assert.deepEqual(rows.find((r) => r.c === c).need, [b.id], `${b.id} completes ${c.id}`);
    for (const c of b.closer) assert.equal(rows.find((r) => r.c === c).need.length, 2);
    assert.ok(b.uses >= b.unlocks.length + b.closer.length);
  }
  assert.equal(bottles[0].unlocks.length, Math.max(...bottles.map((b) => b.unlocks.length)), "the most drinks first");
  // owned bottles never come back
  assert.ok(!bottles.some((b) => shelf.includes(b.id)));
  // an empty shelf still gets an order: the most used first
  const empty = nextBottles(needsOf(list, [], false), "bottle");
  assert.equal(empty[0].unlocks.length, 0);
  assert.ok(empty.slice(0, 3).some((b) => b.id === "gin"), empty.slice(0, 3).map((b) => b.id).join());
});

test("what buying a few things opens, and a pair worth buying together", () => {
  const rows = needsOf(list, [], false);
  const classic = SHELVES.find((s) => s.id === "classic").ids;
  const kitchen = SHELVES.find((s) => s.id === "kitchen").ids;
  const both = opens(rows, [...classic, ...kitchen]);
  assert.ok(both.length > opens(rows, classic).length + opens(rows, kitchen).length, "the kitchen and the bottles open more together");
  for (const c of both) assert.ok(needsOf([c], [...classic, ...kitchen], false)[0].need.length === 0);
  assert.equal(opens(rows, []).length, 0);
  // zero ingredients owned except the classic bottles and the kitchen: any pair opens what the two need
  const shelf = [...classic, ...kitchen];
  const after = needsOf(list, shelf, false);
  const pair = bestPair(after, nextBottles(after));
  if (pair) {
    const single = Math.max(...nextBottles(after).slice(0, 14).map((b) => b.unlocks.length));
    assert.ok(pair.opens.length >= single + 2);
    for (const c of pair.opens) assert.deepEqual(needsOf([c], [...shelf, ...pair.ids], false)[0].need, []);
  }
  // the 0% shelf with its own kitchen makes 0% drinks
  const zero = SHELVES.find((s) => s.zero);
  assert.ok(needsOf(list, zero.ids, true).filter((r) => r.need.length === 0).length >= 6);
});

test("the quick shelves name real ingredients, and each opens drinks", () => {
  const ids = new Set(SHELVES.map((s) => s.id));
  assert.equal(ids.size, SHELVES.length);
  const kitchen = SHELVES.find((s) => s.id === "kitchen").ids;
  for (const s of SHELVES) {
    for (const id of s.ids) assert.ok(ingredientById(id), `${s.id}: ${id}`);
    for (const lang of ["tr", "en"]) assert.ok(s.name[lang] && s.line[lang]);
    const rows = needsOf(list, [], !!s.zero);
    assert.ok(opens(rows, [...s.ids, ...kitchen]).length >= (s.id === "kitchen" ? 1 : 4), `${s.id} opens drinks with the kitchen`);
  }
});

test("the shopping list keeps known ingredients once, leaves out what is owned and reads in shop order", () => {
  assert.deepEqual(cleanShopping(["gin", "gin", "nope", 4, null, "lime"]), ["gin", "lime"]);
  assert.deepEqual(cleanShopping("gin"), []);
  assert.deepEqual(cleanShopping(undefined), []);
  assert.equal(cleanShopping(Array.from({ length: 400 }, (_, i) => list[i % list.length].parts[0].id)).length <= 200, true);
  assert.deepEqual(addToList(["lime"], ["gin", "campari", "lime"], ["campari"]), ["lime", "gin"]);
  assert.deepEqual(shopOrder(["lime", "simple", "gin", "angostura", "campari"]), ["gin", "campari", "angostura", "simple", "lime"]);
  const text = listText(["lime", "gin"], "tr", "Garnish · Alışveriş listesi");
  const lines = text.split("\n");
  assert.equal(lines[0], "Garnish · Alışveriş listesi");
  assert.ok(lines[2].startsWith("☐ ") && lines[2].includes("Cin"), lines[2]);
  assert.ok(lines[2].includes("(") && !lines[2].includes(". "), "what to look for on the label, its first sentence");
  assert.ok(listText(["lime"], "en", "x").includes("Lime"));
});

test("ounces as a bartender writes them, centilitres and millilitres as written", () => {
  assert.equal(quarters(1.75), "1¾");
  assert.equal(quarters(0.5), "½");
  assert.equal(quarters(3), "3");
  const oz = (ml) => inUnit(ml, "oz", "en");
  assert.equal(oz(60), "2 oz");
  assert.equal(oz(45), "1½ oz");
  assert.equal(oz(30), "1 oz");
  assert.equal(oz(22.5), "¾ oz");
  assert.equal(oz(15), "½ oz");
  assert.equal(oz(7.5), "¼ oz");
  assert.equal(oz(10), "2 tsp");
  assert.equal(oz(5), "1 tsp");
  assert.equal(inUnit(10, "oz", "tr"), "2 çay kaşığı");
  assert.equal(oz(150), "5 oz");
  assert.equal(oz(140), "4½ oz", "halves from 4 oz");
  assert.equal(inUnit(22.5, "cl", "tr"), "2,25 cl");
  assert.equal(inUnit(45, "cl", "en"), "4.5 cl");
  assert.equal(inUnit(22.5, "ml", "en"), "22.5 ml");
  assert.equal(inUnit(60, "ml", "en"), "60 ml");
  assert.equal(qty(45, "oz"), "1½");
  assert.equal(cupLabel(30, "oz"), "1 oz");
  assert.equal(cupLabel(60, "cl"), "6 cl");
  // every pour in every recipe reads as something in ounces, never "0 oz"
  for (const c of COCKTAILS)
    for (const p of c.parts)
      if (p.ml > 3) {
        const o = ounces(p.ml);
        assert.ok(o.n && o.n !== "0", `${c.id} ${p.id} ${p.ml}`);
        if (!o.tsp) assert.ok(Math.abs(eval(o.n.replace("¼", "+.25").replace("½", "+.5").replace("¾", "+.75").replace(/^\+/, "")) * OZ - p.ml) / p.ml < 0.25, `${c.id} ${p.id}: ${o.n} oz for ${p.ml} ml`);
      }
});

test("a recipe line in the visitor's unit, scaled for more glasses", () => {
  assert.equal(formatAmount(45, "en", false, "spirit"), "45 ml", "ml stays the default");
  assert.equal(formatAmount(45, "en", false, "spirit", "oz"), "1½ oz");
  assert.equal(formatAmount(45, "en", false, "spirit", "oz", 4), "6 oz");
  assert.equal(formatAmount(22.5, "tr", false, "citrus", "cl", 2), "4,5 cl");
  assert.equal(formatAmount(60, "en", true, "mixer", "oz"), "top 2 oz");
  assert.equal(formatAmount(2, "en", false, "bitters", "oz", 3), "6 dashes", "dashes are counted, not measured");
  assert.equal(formatAmount(0, "tr", false, "other", "ml", 3), "3 avuç");
  assert.equal(formatAmount(0, "en"), "a handful");
});

test("the cookie carries the unit when it is not ml, and old cookies still read", () => {
  const s = { world: "jazz", palette: "noir", lang: "en", zero: false };
  assert.equal(encodeShown(s), "jazz.noir.en.0");
  assert.equal(encodeShown({ ...s, unit: "ml" }), "jazz.noir.en.0");
  assert.equal(encodeShown({ ...s, unit: "oz" }), "jazz.noir.en.0.oz");
  assert.deepEqual(decodeShown("jazz.noir.en.0.oz"), { ...s, unit: "oz" });
  assert.deepEqual(decodeShown("jazz.noir.en.1.cl"), { ...s, zero: true, unit: "cl" });
  assert.deepEqual(decodeShown("jazz.noir.en.0"), s);
  for (const bad of ["jazz.noir.en.0.gal", "jazz.noir.en.0.", "jazz.noir.en.0.oz.x"]) assert.equal(decodeShown(bad), null, bad);
});
