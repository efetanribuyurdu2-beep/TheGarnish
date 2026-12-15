// Damak Defteri (the Palate Journal, roadmap 1.4): entries checked on the way in, the palate map,
// what it leans to, the drinks to try next and the ledger.
import { test } from "node:test";
import assert from "node:assert/strict";
import { COCKTAILS } from "@/core/data/cocktails.ts";
import { AXES, JOURNAL_MAX, NOTE_MAX, PALATE_MIN, baseOf, cleanEntry, cleanJournal, dayOf, drinkProfile, entryId, leaningOf, leaningWords, nextDrinks, palateOf, statsOf, upsertEntry } from "@/lib/palate.ts";

const find = (id) => COCKTAILS.find((c) => c.id === id);
let seq = 0;
const entry = (drink, rating = 0, more = {}) => ({ id: `j${(seq++).toString(36).padStart(4, "0")}`, drink, kind: "made", rating, note: "", date: "2026-12-15", ...more });

test("an entry from storage is checked, never trusted", () => {
  assert.equal(cleanEntry(null), null);
  assert.equal(cleanEntry({ id: "j1", drink: "negroni" }), null, "no date");
  assert.equal(cleanEntry({ id: "J 1", drink: "negroni", date: "2026-12-15" }), null, "odd id");
  assert.equal(cleanEntry({ id: "j1", drink: "<script>", date: "2026-12-15" }), null);
  assert.equal(cleanEntry({ id: "j1", drink: "negroni", date: "15.12.2026" }), null);
  const e = cleanEntry({ id: "j1", drink: "negroni", date: "2026-12-15", rating: 9, kind: "drunk", note: `  ${"a".repeat(NOTE_MAX + 50)}\u0000`, place: "  ", photo: "yes", servings: 40, zero: 1, extra: "x" });
  assert.deepEqual(Object.keys(e).sort(), ["date", "drink", "id", "kind", "note", "rating"]);
  assert.equal(e.rating, 5);
  assert.equal(e.kind, "made");
  assert.equal(e.note.length, NOTE_MAX);
  const f = cleanEntry({ id: "j2", drink: "my-abc", date: "2026-12-14", rating: 3.6, kind: "had", note: "Çok iyi\nikinci satır", place: "Karaköy", photo: true, servings: 3, zero: true });
  assert.deepEqual(f, { id: "j2", drink: "my-abc", date: "2026-12-14", rating: 4, kind: "had", note: "Çok iyi\nikinci satır", place: "Karaköy", photo: true, servings: 3, zero: true });
});

test("the journal: one per id, newest first, capped", () => {
  assert.deepEqual(cleanJournal("nope"), []);
  const list = cleanJournal([
    { id: "j1", drink: "negroni", date: "2026-12-01" },
    { id: "j3", drink: "martini", date: "2026-12-10" },
    { id: "j1", drink: "daiquiri", date: "2026-12-20" },
    { id: "j2", drink: "martini", date: "2026-12-10" },
    "junk",
  ]);
  assert.deepEqual(list.map((e) => e.id), ["j3", "j2", "j1"]);
  assert.equal(list.find((e) => e.id === "j1").drink, "negroni", "the first of a repeated id wins");
  const many = Array.from({ length: JOURNAL_MAX + 10 }, (_, i) => ({ id: `j${i}`, drink: "negroni", date: "2026-12-15" }));
  assert.equal(cleanJournal(many).length, JOURNAL_MAX);
  const up = upsertEntry(list, { ...list[2], note: "yeniden", date: "2026-12-30" });
  assert.equal(up.length, 3);
  assert.equal(up[0].note, "yeniden");
});

test("ids and days", () => {
  assert.match(entryId(1765800000000, 0.5), /^j[a-z0-9]+$/);
  assert.notEqual(entryId(1765800000000, 0.1), entryId(1765800000000, 0.9));
  assert.equal(dayOf(new Date(2026, 0, 5, 23, 59)), "2026-01-05");
});

test("no map before enough entries; liked drinks pull it, a 1 does not", () => {
  assert.equal(palateOf([entry("daiquiri", 5), entry("margarita", 5)], find), null);
  assert.equal(PALATE_MIN, 3);
  const sours = [entry("daiquiri", 5), entry("margarita", 5), entry("whiskey-sour", 4), entry("negroni", 1)];
  const p = palateOf(sours, find);
  assert.equal(p.entries, 4);
  assert.equal(p.drinks, 4);
  assert.equal(p.rated, 4);
  assert.ok(p.avoid, "a drink rated 1 is remembered as one to avoid");
  for (const k of AXES) assert.ok(p.profile[k] >= 0 && p.profile[k] <= 5, k);
  // the negroni (rated 1) weighs nothing: the map is the three sours' alone
  const same = palateOf(sours.slice(0, 3), find);
  assert.deepEqual(p.profile, same.profile);
  // a drink that is gone (a deleted creation) is left out
  assert.equal(palateOf([entry("daiquiri", 5), entry("margarita", 5), entry("my-gone", 5)], find), null);
});

test("what the palate leans to, in words", () => {
  const base = baseOf(COCKTAILS);
  const sour = palateOf([entry("daiquiri", 5), entry("margarita", 5), entry("whiskey-sour", 5), entry("negroni", 2)], find);
  const lean = leaningOf(sour, base);
  // the engine reads a sour as strong first (60 ml of spirit); the negroni rated 2 is what it shies from
  assert.equal(lean.more[0], "strong", `a sour lover: ${lean.more}`);
  assert.equal(lean.less, "bitter");
  assert.ok(lean.more.length >= 1 && lean.more.length <= 2);
  assert.ok(!lean.more.includes(lean.less));
  const w = leaningWords(lean);
  assert.match(w.tr, /^Damağın sert.* içkilere yatkın; acı olanlara daha az\.$/);
  assert.match(w.en, /^Your palate leans to strong.* drinks, less to bitter ones\.$/);
  // stirred and bitter; long and fresh
  const bitter = palateOf([entry("negroni", 5), entry("boulevardier", 5), entry("americano", 4)], find);
  assert.equal(leaningOf(bitter, base).more[0], "bitter");
  const fresh = palateOf([entry("pina-colada", 5), entry("mojito", 5), entry("paloma", 4)], find);
  assert.equal(leaningOf(fresh, base).more[0], "fresh");
  // the axes spread differently: sour is read against its own spread, not aromatic's
  for (const k of AXES) assert.ok(base.spread[k] > 0, k);
});

test("next drinks: near the palate, none already in the journal, stable", () => {
  const entries = [entry("daiquiri", 5), entry("margarita", 5), entry("whiskey-sour", 4)];
  const p = palateOf(entries, find);
  const tried = new Set(entries.map((e) => e.drink));
  const next = nextDrinks(p, COCKTAILS, tried, 3);
  assert.equal(next.length, 3);
  for (const c of next) assert.ok(!tried.has(c.id));
  assert.deepEqual(next.map((c) => c.id), nextDrinks(p, COCKTAILS, tried, 3).map((c) => c.id));
  // they are nearer the palate than the average drink is
  const d = (c) => Math.sqrt(AXES.reduce((s, k) => s + (drinkProfile(c)[k] - p.profile[k]) ** 2, 0));
  const mean = COCKTAILS.reduce((s, c) => s + d(c), 0) / COCKTAILS.length;
  for (const c of next) assert.ok(d(c) < mean, c.id);
});

test("every drink, original and 0%, can be journalled and mapped", () => {
  const all = COCKTAILS.flatMap((c) => [entry(c.id, 4), entry(c.id, 3, { zero: true })]);
  const p = palateOf(all, find);
  assert.equal(p.entries, COCKTAILS.length * 2);
  for (const k of AXES) assert.ok(Number.isFinite(p.profile[k]));
  for (const e of all) assert.deepEqual(cleanEntry(e), e);
});

test("the ledger", () => {
  const s = statsOf([entry("daiquiri", 5), entry("daiquiri", 4, { kind: "had" }), entry("negroni", 5), entry("martini")]);
  assert.equal(s.made, 3);
  assert.equal(s.had, 1);
  assert.equal(s.drinks, 3);
  assert.equal(s.average, 4.7);
  assert.equal(s.favourite, "negroni");
  assert.deepEqual(statsOf([]), { made: 0, had: 0, drinks: 0, average: null, favourite: null });
  assert.equal(statsOf([entry("negroni", 2)]).favourite, null, "a 2 is nobody's favourite");
});
