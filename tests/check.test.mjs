// The automatic check every drink passes (content wave 1.7, src/core/check.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { COCKTAILS, GARNISHES } from "@/core/data/cocktails.ts";
import { checkAll, checkCocktail, kindOf, ROOM, WINDOWS } from "@/core/check.ts";
import { analyse } from "@/core/balance.ts";

const errors = (c) => checkCocktail(c, new Set(COCKTAILS.map((x) => x.id)), GARNISHES).filter((f) => f.level === "error");
const daiquiri = COCKTAILS.find((c) => c.id === "daiquiri");

test("every drink passes the check", () => {
  const found = checkAll(COCKTAILS, GARNISHES);
  const bad = [...found].flatMap(([id, f]) => f.filter((x) => x.level === "error").map((x) => `${id}: ${x.msg}`));
  assert.deepEqual(bad, []);
});

test("the check refuses what a bartender would send back", () => {
  assert.deepEqual(errors(daiquiri), []);
  const sour = { ...daiquiri, parts: [{ id: "white-rum", ml: 60 }, { id: "lime", ml: 45 }] };
  assert.ok(errors(sour).some((f) => f.rule.endsWith("sugar") || f.rule.endsWith("sugar:acid")), "lime without sugar");
  const syrup = { ...daiquiri, parts: [{ id: "white-rum", ml: 60 }, { id: "lime", ml: 10 }, { id: "simple", ml: 45 }] };
  assert.ok(errors(syrup).length, "a syrup with rum in it");
  const flood = { ...daiquiri, parts: [{ id: "white-rum", ml: 120 }, { id: "lime", ml: 45 }, { id: "simple", ml: 45 }] };
  assert.ok(errors(flood).some((f) => f.rule === "glass"), "does not fit a coupe");
  const neat = { ...daiquiri, method: "stir", parts: [{ id: "overproof-rum", ml: 90 }, { id: "simple", ml: 5 }] };
  assert.ok(errors(neat).some((f) => f.rule === "spirit.abv"), "too strong");
  assert.ok(errors({ ...daiquiri, parts: [{ id: "unicorn-tears", ml: 30 }, { id: "lime", ml: 20 }] }).some((f) => f.rule === "parts"));
  assert.ok(errors({ ...daiquiri, garnish: "glitter-bomb" }).some((f) => f.rule === "garnish"));
  assert.ok(errors({ ...daiquiri, parent: "nope" }).some((f) => f.rule === "parent"));
  assert.ok(errors({ ...daiquiri, story: { tr: "", en: "x" } }).some((f) => f.rule === "story"));
});

test("every kind's window holds drinks, and every glass has room", () => {
  const kinds = new Set(COCKTAILS.map((c) => kindOf(c, analyse(c.parts, c.method))));
  for (const k of Object.keys(WINDOWS)) assert.ok(kinds.has(k), `no drink of kind ${k}`);
  for (const c of COCKTAILS) assert.ok(ROOM[c.glass] > 0, c.glass);
});

test("ids and English names are unique", () => {
  const twin = [...COCKTAILS, { ...daiquiri }];
  assert.ok(checkAll(twin, GARNISHES).get("daiquiri").some((f) => f.rule === "id"));
});
