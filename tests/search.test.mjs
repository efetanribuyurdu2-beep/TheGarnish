// Every recipe in every world (roadmap 0.5): the catalogue without the world lock,
// the search across every world, the Japanese names on Sakura's menu and the
// speakeasy's password.
import { test } from "node:test";
import assert from "node:assert/strict";
import { COCKTAILS } from "../src/data/cocktails.ts";
import { JA, JA_WORLD } from "../src/data/ja.ts";
import { WORLDS } from "../src/data/worlds.ts";
import { allCocktails, isClassic, otherWorlds, signaturesOf } from "../src/lib/catalog.ts";
import { fold, scoreCocktail, searchCocktails, searchIngredients } from "../src/lib/search.ts";
import { rightPassword } from "../src/lib/door.ts";

const ids = (list) => list.map((c) => c.id);

test("every world sees every recipe, its own signatures first and the guest bars after the classics", () => {
  const mine = { ...COCKTAILS[0], id: "my-test", author: "me", world: "jazz" };
  for (const w of WORLDS) {
    const all = allCocktails(w.id, [mine]);
    assert.equal(all.length, COCKTAILS.length + 1, `${w.id}: not every recipe`);
    assert.equal(new Set(ids(all)).size, all.length, `${w.id}: a drink twice`);
    const own = signaturesOf(w.id);
    assert.ok(own.length > 0, `${w.id} has no signatures`);
    assert.deepEqual(ids(all.slice(0, own.length)), ids(own), `${w.id}: its own signatures do not come first`);
    const firstGuest = all.findIndex((c) => c.world !== "all" && c.world !== w.id);
    const lastClassic = all.findLastIndex((c) => c.world === "all");
    assert.ok(firstGuest > lastClassic, `${w.id}: a guest signature before the classics`);
    assert.equal(all.at(-1).id, "my-test", `${w.id}: the visitor's own do not come last`);
    assert.equal(otherWorlds(w.id).length, WORLDS.length - 1);
  }
  // before a world is chosen (the gate), still every recipe
  assert.equal(allCocktails(null).length, COCKTAILS.length);
  assert.ok(allCocktails(null).filter(isClassic).length >= 20);
});

test("fold: Turkish letters, accents and apostrophes meet their plain forms", () => {
  assert.equal(fold("Kına Gecesi"), "kina gecesi");
  assert.equal(fold("İSTANBUL"), "istanbul");
  assert.equal(fold("ISPARTA"), "isparta");
  assert.equal(fold("Glögg · Piña"), "glogg pina");
  assert.equal(fold("Bee's Knees"), "bees knees");
  assert.equal(fold("Chinotto & Biberiye"), "chinotto biberiye");
  assert.equal(fold("  "), "");
});

test("search finds a drink by name in either language, without its accents", () => {
  const all = allCocktails("maison");
  const first = (q) => searchCocktails(all, q)[0]?.id;
  assert.equal(first("negroni"), "negroni");
  assert.equal(first("NEGRONI"), "negroni");
  assert.equal(first("kina"), "nar-sumak-sour"); // Kına Gecesi
  assert.equal(first("henna night"), "nar-sumak-sour");
  assert.equal(first("bees knees"), "bees-knees");
  assert.equal(first("bee's"), "bees-knees");
  assert.equal(first("pina"), "pina-colada");
  assert.equal(first("glogg"), "glogg");
  assert.equal(first("ネグローニ"), "negroni"); // the oshinagaki's name
  assert.deepEqual(searchCocktails(all, "zzzz"), []);
  assert.equal(searchCocktails(all, "   ").length, all.length, "an empty search keeps the list");
});

test("search finds drinks by what is in them, by world and by bar; every word must match", () => {
  const all = allCocktails("riviera");
  // rakı is in Lion's Milk (Anatolia), whatever world the visitor is in
  assert.ok(ids(searchCocktails(all, "raki")).includes("gul-raki-highball"));
  // "cin limon": gin and lemon, both
  const gl = searchCocktails(all, "cin limon");
  assert.ok(gl.length > 3);
  assert.ok(ids(gl).includes("white-lady") && ids(gl).includes("tom-collins"));
  for (const c of gl) assert.ok(scoreCocktail(c, "cin") > 0 && scoreCocktail(c, "limon") > 0, `${c.id} lacks a word`);
  // a world's name or its bar's finds its signatures
  for (const q of ["jazz", "blind tiger"]) {
    const found = searchCocktails(all, q);
    assert.ok(signaturesOf("jazz").every((c) => found.includes(c)), `${q}: a Jazz signature missing`);
  }
  // a name beats an ingredient: "yuzu" lists the yuzu drinks with the name first
  assert.equal(searchCocktails(all, "yuzu")[0].id, "yuzu-whisky-sour");
  // ties keep the list's own order (this world first)
  const sours = searchCocktails(allCocktails("boreal"), "sour");
  assert.ok(sours.findIndex((c) => c.id === "lingon-sour") < sours.findIndex((c) => c.id === "hanami-sour"));
});

test("search finds bottles in the cellar", () => {
  assert.equal(searchIngredients("raki")[0].id, "raki");
  assert.ok(searchIngredients("yuzu").some((i) => i.id === "yuzu"));
  assert.deepEqual(searchIngredients(""), []);
  assert.ok(searchIngredients("a", 3).length <= 3);
});

test("every drink has a Japanese name for Sakura's menu, and every world a name in its guest list", () => {
  for (const c of COCKTAILS) assert.ok(JA[c.id], `${c.id} has no Japanese name`);
  for (const w of WORLDS) assert.ok(JA_WORLD[w.id], `${w.id} has no Japanese name`);
});

test("the speakeasy's password: forgiving about case, spaces and the apostrophe", () => {
  const jazz = WORLDS.find((w) => w.password);
  assert.equal(jazz.id, "jazz");
  for (const said of ["bees knees", "BEES KNEES", "Bee's Knees", " beesknees ", jazz.password.said]) {
    assert.ok(rightPassword(said, jazz.password.answer), said);
  }
  assert.ok(!rightPassword("bees", jazz.password.answer));
  assert.ok(!rightPassword("", jazz.password.answer));
});
