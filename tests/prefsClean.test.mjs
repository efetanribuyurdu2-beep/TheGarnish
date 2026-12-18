import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanCreation, cleanPrefs } from "@/lib/prefsClean";
import { DEFAULT_PARTY, MAX_DRINKS } from "@/lib/party";

const first = { world: "riviera", palette: "noir", lang: "en", favourites: [], bar: [], creations: [], zero: false, stamps: {}, traveller: "", jazzKey: false, sfx: true, party: DEFAULT_PARTY, secrets: {}, badges: {}, advent: {} };
const drink = { id: "own-1", name: { tr: "Benim", en: "Mine" }, world: "jazz", root: "daiquiri", glass: "coupe", ice: "none", method: "shake", garnish: "lime-wheel", parts: [{ id: "white-rum", ml: 60 }, { id: "lime", ml: 25 }, { id: "simple", ml: 20 }], moods: ["party"] };

test("a world that is not one of ours is no world yet; the rest keeps what is good", () => {
  for (const world of ["", "atlantis", 7, undefined, null, {}]) assert.equal(cleanPrefs({ world }, first).world, null, JSON.stringify(world));
  const ok = cleanPrefs({ world: "sakura", palette: "bordeaux", lang: "tr", zero: true, sfx: false, jazzKey: true }, first);
  assert.deepEqual([ok.world, ok.palette, ok.lang, ok.zero, ok.sfx, ok.jazzKey], ["sakura", "bordeaux", "tr", true, false, true]);
  const bad = cleanPrefs({ palette: "neon", lang: "de", zero: "yes", sfx: 0, jazzKey: "1" }, first);
  assert.deepEqual([bad.palette, bad.lang, bad.zero, bad.sfx, bad.jazzKey], ["noir", "en", false, true, false], "wrong shapes keep the page's own");
});

test("nothing of the wrong shape survives, and nothing throws", () => {
  for (const saved of [null, 3, "x", [], { favourites: "negroni", bar: { a: 1 }, creations: "no", stamps: [], traveller: 9, party: "big", secrets: 1, badges: null, advent: [] }]) {
    const c = cleanPrefs(saved, first);
    assert.deepEqual([c.favourites, c.bar, c.creations, c.stamps, c.traveller, c.party, c.secrets, c.badges, c.advent], [[], [], [], {}, "", DEFAULT_PARTY, {}, {}, {}]);
  }
  const c = cleanPrefs({ favourites: ["negroni", "negroni", 4, ""], stamps: { "jazz:arrival": "2026-12-01", bad: 5 }, traveller: "A".repeat(90), secrets: { "2026-W50": { ing: "gin", date: "2026-12-10" }, w: { ing: 1 } }, advent: { 2027: [1, 2, 2, 40, 1.5], x: [1] } }, first);
  assert.deepEqual(c.favourites, ["negroni"]);
  assert.deepEqual(c.stamps, { "jazz:arrival": "2026-12-01" });
  assert.equal(c.traveller.length, 40);
  assert.deepEqual(Object.keys(c.secrets), ["2026-W50"]);
  assert.deepEqual(c.advent, { 2027: [1, 2] });
});

test("the party is clamped", () => {
  const p = cleanPrefs({ party: { guests: -4, hours: 99, drinks: [...Array(10)].map((_, i) => ({ id: `d${i}`, n: i === 0 ? -1 : 3 })).concat([{ n: 2 }]) } }, first).party;
  assert.equal(p.guests, 1);
  assert.equal(p.hours, 24);
  assert.equal(p.drinks.length, MAX_DRINKS);
  assert.deepEqual(p.drinks[0], { id: "d0" }, "a negative count is dropped, the drink kept");
  assert.deepEqual(p.drinks[1], { id: "d1", n: 3 });
});

test("a broken creation is dropped, a good one kept and repaired", () => {
  assert.equal(cleanCreation(null), undefined);
  assert.equal(cleanCreation({ id: "x", parts: [{ id: "no-such-bottle", ml: 30 }] }), undefined, "nothing drinkable left");
  const kept = cleanCreation({ ...drink, glass: "bucket", ice: 3, method: "teleport", world: "", name: { tr: "", en: "Mine" }, parts: [...drink.parts, { id: "ghost", ml: 5 }, { id: "soda", ml: 9999, top: true }] });
  assert.equal(kept.glass, "coupe");
  assert.equal(kept.ice, "none");
  assert.equal(kept.method, "shake");
  assert.equal(kept.world, "maison");
  assert.equal(kept.name.tr, "Mine");
  assert.deepEqual(kept.parts.map((p) => p.id), ["white-rum", "lime", "simple", "soda"]);
  assert.deepEqual(kept.parts[3], { id: "soda", ml: 400, top: true });
  const list = cleanPrefs({ creations: [drink, { id: "own-1", parts: drink.parts }, { nope: 1 }, { ...drink, id: "own-2" }] }, first).creations;
  assert.deepEqual(list.map((c) => c.id), ["own-1", "own-2"], "the first of an id wins, junk goes");
});
