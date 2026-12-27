// The season layer: windows, the badge's year, the boot script, the season's drinks.
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { SEASONS, seasonById, inSeason, seasonOn, seasonYear, badgeKey, cardSeason, daysToEnd, daysToStart, nearestSeason, SEASON_BOOT, seasonHere } from "@/lib/seasons";
import { WORLDS } from "@/core/data/worlds";
import { COCKTAILS } from "@/core/data/cocktails";
import { allCocktails, isClassic, seasonDrinks } from "@/lib/catalog";
import { isZeroCocktail } from "@/core/zero";
import { readFileSync } from "node:fs";
import { analyse } from "@/core/balance";

const scene = JSON.parse(readFileSync(new URL("../src/data/scene3d.json", import.meta.url)));

const yilbasi = seasonById("yilbasi");
const day = (y, m, d) => new Date(y, m - 1, d, 12);

test("Yılbaşı runs from 1 December to 1 January, across the new year", () => {
  assert.ok(yilbasi);
  assert.equal(inSeason(yilbasi, day(2026, 11, 30)), false);
  assert.equal(inSeason(yilbasi, day(2026, 12, 1)), true);
  assert.equal(inSeason(yilbasi, day(2026, 12, 31)), true);
  assert.equal(inSeason(yilbasi, day(2027, 1, 1)), true);
  assert.equal(inSeason(yilbasi, day(2027, 1, 2)), false);
  assert.equal(seasonOn(day(2026, 7, 14)), undefined);
  assert.equal(seasonOn(day(2026, 12, 11))?.id, "yilbasi");
});

test("the badge belongs to the year the season ends in", () => {
  assert.equal(seasonYear(yilbasi, day(2026, 12, 11)), 2027);
  assert.equal(badgeKey(yilbasi, day(2026, 12, 11)), "yilbasi-2027");
  assert.equal(badgeKey(yilbasi, day(2027, 1, 1)), "yilbasi-2027");
  assert.equal(badgeKey(yilbasi, day(2027, 12, 2)), "yilbasi-2028");
});

test("days to the end and to the next opening", () => {
  assert.equal(daysToEnd(yilbasi, day(2026, 12, 11)), 21);
  assert.equal(daysToEnd(yilbasi, day(2026, 12, 31)), 1);
  assert.equal(daysToEnd(yilbasi, day(2027, 1, 1)), 0);
  assert.equal(daysToStart(yilbasi, day(2026, 12, 11)), 0);
  assert.equal(daysToStart(yilbasi, day(2027, 1, 2)), 333);
  assert.equal(daysToStart(yilbasi, day(2026, 11, 30)), 1);
});

/** Runs the inline boot script as the browser would, on a given date and address. */
function boot({ date, search = "", stored = null }) {
  const store = new Map(stored == null ? [] : [["garnish:season", stored]]);
  const h = { dataset: {} };
  const RealDate = Date;
  class FakeDate extends RealDate {
    constructor(...a) { super(...(a.length ? a : [date.getTime()])); }
  }
  vm.runInNewContext(SEASON_BOOT, {
    h, Date: FakeDate, URLSearchParams,
    location: { search },
    sessionStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) },
  });
  return { season: h.dataset.season, stored: store.get("garnish:season") ?? null };
}

test("the boot script uses the same windows as inSeason", () => {
  for (let i = 0; i < 366; i++) {
    const d = day(2027, 1, 1 + i);
    assert.equal(boot({ date: d }).season, seasonOn(d)?.id, d.toDateString());
  }
});

test("?mevsim= previews a season for the tab, and yok turns it off", () => {
  const june = day(2027, 6, 15);
  const preview = boot({ date: june, search: "?mevsim=yilbasi" });
  assert.equal(preview.season, "yilbasi");
  assert.equal(preview.stored, "yilbasi");
  assert.equal(boot({ date: june, stored: "yilbasi" }).season, "yilbasi", "kept for the tab");
  assert.equal(boot({ date: june, search: "?season=yilbasi" }).season, "yilbasi", "English name too");
  assert.equal(boot({ date: day(2026, 12, 11), search: "?mevsim=yok" }).season, undefined);
  assert.equal(boot({ date: day(2026, 12, 11), stored: "off" }).season, undefined);
  assert.equal(boot({ date: day(2026, 12, 11), search: "?mevsim=bilinmeyen" }).season, "yilbasi", "an unknown name changes nothing");
});

test("seasonHere (the hook's own reading) agrees with the boot script", () => {
  const cases = [
    { date: day(2026, 12, 14) }, { date: day(2027, 6, 15) },
    { date: day(2027, 6, 15), stored: "yilbasi" }, { date: day(2026, 12, 11), stored: "yok" },
    { date: day(2026, 12, 11), stored: "off" }, { date: day(2026, 12, 11), stored: "bilinmeyen" },
  ];
  for (const c of cases) {
    assert.equal(seasonHere(c.date, c.stored ?? null)?.id, boot(c).season, `${c.date.toDateString()} ${c.stored}`);
  }
});

test("every season speaks in every world's voice, in both languages", () => {
  for (const s of SEASONS) {
    for (const k of ["name", "tagline", "intro", "task"]) assert.ok(s[k]?.tr && s[k]?.en, `${s.id}.${k}`);
    for (const w of WORLDS) assert.ok(s.host[w.id]?.tr && s.host[w.id]?.en, `${s.id}.host.${w.id}`);
  }
});

test("the season's drinks: shared by every world, some alcohol-free, all balanced", () => {
  const ids = new Set(COCKTAILS.map((c) => c.id));
  assert.equal(ids.size, COCKTAILS.length, "ids are unique");
  for (const s of SEASONS) {
    const drinks = seasonDrinks(s.id);
    assert.ok(drinks.length >= 8 && drinks.length <= 12, `${s.id}: ${drinks.length} drinks`);
    assert.ok(drinks.filter(isZeroCocktail).length >= 2, `${s.id}: alcohol-free drinks`);
    for (const c of drinks) {
      assert.equal(c.world, "all", c.id);
      assert.equal(isClassic(c), false, `${c.id} is not a classic`);
      assert.ok(c.story?.tr && c.story?.en, `${c.id} story`);
      const a = analyse(c.parts, c.method);
      assert.equal(a.tip?.kind, "ok", `${c.id}: ${JSON.stringify(a.tip)}`);
    }
    for (const w of WORLDS) {
      const seen = new Set(allCocktails(w.id, []).map((c) => c.id));
      for (const c of drinks) assert.ok(seen.has(c.id), `${c.id} in ${w.id}`);
    }
  }
  assert.deepEqual(seasonDrinks(undefined), []);
});

test("the year's seasons: one at a time, the next one named, each badge readable back", () => {
  for (let i = 0; i < 366; i++) {
    const d = day(2027, 1, 1 + i);
    const on = SEASONS.filter((s) => inSeason(s, d));
    assert.ok(on.length <= 1, `${d.toDateString()}: ${on.map((s) => s.id)}`);
    assert.equal(nearestSeason(d).id, on[0]?.id ?? nearestSeason(d).id);
  }
  assert.equal(seasonOn(day(2027, 1, 2))?.id, "ocak");
  assert.equal(seasonOn(day(2027, 2, 14))?.id, "sevgililer");
  assert.equal(nearestSeason(day(2027, 11, 1)).id, "yilbasi");
  // the badge's key is split at its hyphen (StampToast, /defter, /season)
  for (const s of SEASONS) assert.deepEqual(badgeKey(s, day(2027, s.from[0], s.from[1])).split("-").length, 2, s.id);
});

test("every season sets the bar and has a card to send; Dry January is dry", () => {
  for (const s of SEASONS) {
    const ids = seasonDrinks(s.id).map((c) => c.id);
    for (const id of [...s.trio, s.card.drink]) assert.ok(ids.includes(id), `${s.id}: ${id}`);
    assert.ok(scene.p[s.id], `${s.id}: its flowers (art/3b/season.py)`);
    for (const k of ["send", "sub", "title", "from", "anon", "line"]) assert.ok(s.card[k]?.tr && s.card[k]?.en, `${s.id}.card.${k}`);
    for (const l of ["tr", "en"]) assert.ok(s.card.from[l].includes("{name}"), `${s.id}.card.from`);
  }
  assert.ok(seasonDrinks("ocak").every(isZeroCocktail));
  assert.equal(cardSeason(COCKTAILS.find((c) => c.id === "ask-mektubu")).id, "sevgililer");
  assert.equal(cardSeason(COCKTAILS.find((c) => c.id === "negroni")).id, "yilbasi", "the first cards were New Year's");
});
