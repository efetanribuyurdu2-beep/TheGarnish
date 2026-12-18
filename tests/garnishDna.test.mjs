import { test } from "node:test";
import assert from "node:assert/strict";
import { COCKTAILS } from "@/core/data/cocktails.ts";
import { WORLDS } from "@/core/data/worlds.ts";
import { AXES, baseOf, palateOf } from "@/lib/palate.ts";
import { engraving, garnishDna } from "@/lib/garnishDna.ts";

const base = baseOf(COCKTAILS);
const find = (id) => COCKTAILS.find(c => c.id === id);
const entry = (drink, rating = 5, zero = false) => ({ drink, rating, zero });
const dna = entries => garnishDna(palateOf(entries, find), base);
const fresh = [entry("pina-colada"), entry("mojito"), entry("paloma", 4)];

test("DNA needs three different rated recipes and at least one liked drink", () => {
  assert.equal(dna([]), null);
  assert.equal(dna([fresh[0], fresh[1], entry("mojito", 4, true), entry("paloma", 0), entry("my-gone")]), null);
  assert.equal(dna(fresh.map(e => ({...e, rating: 3}))), null);
  assert.equal(dna(fresh).title.en, "The Sea Breeze");
  assert.equal(dna(fresh.slice(1)), null);
});

test("DNA follows the journal, including 0%, without exposing notes or place", () => {
  const bitter = [entry("negroni"), entry("boulevardier"), entry("americano", 4)];
  assert.equal(dna(bitter).title.tr, "Acı Tutkunu");
  assert.deepEqual(dna(bitter), dna(bitter.map(e => ({ ...e, note: "private", place: "private" }))));
  const zero = bitter.map(e => ({ ...e, zero: true }));
  assert.deepEqual(dna(zero).profile, palateOf(zero, find).profile);
  assert.notDeepEqual(dna(zero).profile, dna(bitter).profile);
});

test("six distinctive identities in both languages plus a neutral profile", () => {
  const p = palateOf(fresh, find);
  const identify = profile => garnishDna({ ...p, profile }, base).title;
  const titles = AXES.map(k => identify({ ...base.mean, [k]: base.mean[k] + base.spread[k] }));
  titles.push(identify(base.mean));
  for (const lang of ["tr", "en"]) {
    assert.equal(new Set(titles.map(t => t[lang])).size, 7);
    assert.ok(titles.every(t => t[lang]));
  }
});

test("engraving reflects each axis and each world", () => {
  const profile = dna(fresh).profile;
  const patterns = WORLDS.map(w => JSON.stringify(engraving(profile, w.id)));
  assert.equal(new Set(patterns).size, WORLDS.length);
  for (const k of AXES) {
    assert.notDeepEqual(engraving(profile, "sakura"), engraving({ ...profile, [k]: profile[k] + 0.1 }, "sakura"));
  }
});
