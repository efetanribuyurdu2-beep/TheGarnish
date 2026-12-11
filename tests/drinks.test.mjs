// The drink maths and the features built on it: alcohol-free versions, balance,
// share links and the weekly secret ingredient.
import { test } from "node:test";
import assert from "node:assert/strict";
import { COCKTAILS } from "../src/data/cocktails.ts";
import { INGREDIENTS, ingredientById } from "../src/data/ingredients.ts";
import { WORLDS } from "../src/data/worlds.ts";
import { analyse } from "../src/lib/balance.ts";
import { isAlcoholic, isZeroCocktail, pour, toZero, zeroSwap } from "../src/lib/zero.ts";
import { readShare, shareCode } from "../src/lib/share.ts";
import { secretFor, weekId } from "../src/lib/secret.ts";

const finite = (a, what) => {
  for (const k of ["volume", "finalVolume", "dilution", "abv", "sugar", "acid", "balance", "kcal"]) {
    assert.ok(Number.isFinite(a[k]), `${what}: ${k} = ${a[k]}`);
  }
};

test("every alcoholic ingredient has an alcohol-free stand-in that exists", () => {
  for (const i of INGREDIENTS.filter((x) => isAlcoholic(x.id))) {
    for (const [id, f] of zeroSwap(i.id)) {
      assert.ok(ingredientById(id), `${i.id} → "${id}" does not exist`);
      assert.ok(!isAlcoholic(id), `${i.id} → "${id}" still has alcohol`);
      assert.ok(f >= 0 && f <= 1, `${i.id} → ${id}: factor ${f}`);
    }
  }
});

test("every cocktail poured alcohol-free has no alcohol left, and keeps its volume", () => {
  for (const c of COCKTAILS) {
    const zero = toZero(c.parts);
    assert.ok(zero.every((p) => !isAlcoholic(p.id)), `${c.id}: alcohol left in the 0% version`);
    assert.ok(analyse(zero, c.method).abv < 0.005, `${c.id}: 0% version is not alcohol-free`);
    const before = c.parts.reduce((s, p) => s + p.ml, 0);
    const after = zero.reduce((s, p) => s + p.ml, 0);
    assert.ok(Math.abs(after - before) <= Math.max(2, before * 0.1), `${c.id}: ${before} ml became ${after} ml`);
  }
});

test("pour() leaves originals alone and zero-proof originals untouched", () => {
  for (const c of COCKTAILS) {
    assert.equal(pour(c, false).swapped, false);
    assert.equal(pour(c, false).parts, c.parts);
    if (isZeroCocktail(c)) assert.equal(pour(c, true).swapped, false, `${c.id} is already alcohol-free`);
    else assert.equal(pour(c, true).swapped, true, `${c.id}: 0% switch did nothing`);
  }
});

test("analyse(): every cocktail gives a believable drink", () => {
  for (const c of COCKTAILS) {
    const a = analyse(c.parts, c.method);
    finite(a, c.id);
    assert.ok(a.volume > 0, `${c.id}: empty`);
    assert.ok(a.finalVolume >= a.volume, `${c.id}: dilution made it smaller`);
    assert.ok(a.dilution >= 0 && a.dilution <= 1, `${c.id}: dilution ${a.dilution}`);
    assert.ok(a.abv >= 0 && a.abv <= 0.4, `${c.id}: ABV ${(a.abv * 100).toFixed(1)}%`);
    assert.ok(a.balance >= -1 && a.balance <= 1, `${c.id}: balance ${a.balance}`);
    assert.match(a.color, /^#[0-9a-f]{6}$/i, `${c.id}: colour`);
    if (isZeroCocktail(c)) assert.ok(a.abv < 0.005, `${c.id}: alcohol-free original has alcohol`);
    else assert.ok(a.abv > 0.02, `${c.id}: barely any alcohol`);
  }
});

test("analyse(): dilution follows the method", () => {
  const parts = [{ id: "gin", ml: 60 }, { id: "dry-vermouth", ml: 10 }];
  const stir = analyse(parts, "stir");
  const shake = analyse(parts, "shake");
  assert.ok(shake.dilution > stir.dilution, "shaking dilutes more than stirring");
  assert.ok(shake.abv < stir.abv);
  assert.equal(analyse([], "stir").style, "empty");
});

test("analyse(): lands where Dave Arnold measured (Liquid Intelligence)", () => {
  // his classic Daiquiri, 2 oz rum, ¾ lime, ¾ simple, shaken: about 15% ABV, about 5¼ oz
  const daiquiri = analyse([{ id: "white-rum", ml: 60 }, { id: "lime", ml: 22.5 }, { id: "simple", ml: 22.5 }], "shake");
  assert.ok(daiquiri.abv > 0.14 && daiquiri.abv < 0.16, `Daiquiri ${(daiquiri.abv * 100).toFixed(1)}%`);
  assert.ok(daiquiri.finalVolume > 150 && daiquiri.finalVolume < 170, `Daiquiri ${daiquiri.finalVolume.toFixed(0)} ml`);
  // a shaken drink never takes on more water than its own volume (the first edition's misprint did)
  for (const c of COCKTAILS.filter((x) => x.method === "shake" || x.method === "dryshake")) {
    const a = analyse(c.parts, c.method);
    assert.ok(a.dilution < 0.7, `${c.id}: shaken dilution ${a.dilution.toFixed(2)}`);
  }
});

test("share links: every site cocktail comes back in every world, language and 0%", () => {
  for (const c of COCKTAILS) {
    for (const w of WORLDS) {
      for (const lang of ["tr", "en"]) {
        for (const zero of [false, true]) {
          const palettes = w.id === "maison" ? ["noir", "midnight", "bordeaux"] : ["noir"];
          for (const palette of palettes) {
            const code = shareCode(c, { world: w.id, palette, lang, zero });
            const back = readShare(code);
            assert.ok(back, `${code} did not read back`);
            assert.equal(back.cocktail.id, c.id);
            assert.deepEqual([back.world, back.palette, back.lang, back.zero, back.creation], [w.id, palette, lang, zero, false], code);
          }
        }
      }
    }
  }
});

test("share links: a visitor's creation travels whole", () => {
  const mine = {
    ...COCKTAILS.find((c) => c.id === "negroni"),
    id: "mine-1",
    name: { tr: "Gece Yarısı Şerbeti", en: "Midnight Sherbet" },
    parts: [{ id: "gin", ml: 30 }, { id: "campari", ml: 25 }, { id: "soda", ml: 60, top: true }],
    author: "me",
  };
  const code = shareCode(mine, { world: "anatolia", palette: "noir", lang: "tr", zero: true, by: "Efe" });
  assert.ok(code.startsWith("~"));
  const back = readShare(code);
  assert.ok(back?.creation);
  assert.deepEqual(back.cocktail.name, mine.name);
  assert.deepEqual(back.cocktail.parts, mine.parts);
  assert.equal(back.cocktail.parent, mine.parent);
  assert.deepEqual([back.world, back.lang, back.zero, back.by], ["anatolia", "tr", true, "Efe"]);
  assert.equal(readShare(code)?.cocktail.id, back.cocktail.id, "the same link gives the same id");
});

test("share links: anything malformed or unknown is refused", () => {
  const bad = (parts) => "~" + Buffer.from(JSON.stringify({ v: 1, w: "jazz", l: "en", n: "X", r: "sidecar", g: "coupe", i: "none", m: "shake", ga: "none", x: parts })).toString("base64url");
  for (const code of ["", "nope.maison.tr", "negroni.mars.tr", "~", "~not-base64!", "~e30", bad([]), bad([["no-such-bottle", 30]]), bad([["gin", 9999]]), bad([["gin", -5]])]) {
    assert.equal(readShare(code), undefined, `"${code}" should be refused`);
  }
  assert.ok(readShare(bad([["gin", 60]])), "the same shape with a real bottle reads");
});

test("weekly secret ingredient: ISO weeks, one bottle a week that exists", () => {
  assert.equal(weekId(new Date(2026, 11, 11)), "2026-W50");
  assert.equal(weekId(new Date(2021, 0, 1)), "2020-W53");
  assert.equal(weekId(new Date(2024, 11, 30)), "2025-W01");
  const year = new Set();
  for (let w = 1; w <= 52; w++) {
    const i = secretFor(`2027-W${String(w).padStart(2, "0")}`);
    assert.ok(i && ingredientById(i.id), `2027-W${w}: no ingredient`);
    year.add(i.id);
  }
  assert.ok(year.size >= 40, `only ${year.size} different bottles in a year`);
  assert.equal(secretFor("2026-W50").id, secretFor("2026-W50").id, "the same for everyone");
});
