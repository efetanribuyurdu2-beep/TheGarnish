// The data every page is built from: ingredients, cocktails, worlds and the Cocktail Book.
// A broken id here shows up as an empty glass or a missing page, so CI checks them all.
import { test } from "node:test";
import assert from "node:assert/strict";
import { COCKTAILS, GARNISHES, ROOTS, MOODS } from "../src/data/cocktails.ts";
import { INGREDIENTS, ingredientById } from "../src/data/ingredients.ts";
import { WORLDS } from "../src/data/worlds.ts";
import { BOOK_FROM_SITE, BOOK_EXTRAS } from "../src/data/book.ts";
import { BOOK_DETAIL } from "../src/data/bookDetail.ts";
import { BOOK_PHOTOS } from "../src/data/bookPhotos.ts";
import { isZeroCocktail } from "../src/lib/zero.ts";
import { allCocktails, signaturesOf } from "../src/lib/catalog.ts";

const WORLD_IDS = WORLDS.map((w) => w.id);
const HEX = /^#[0-9a-f]{6}$/i;
const both = (l, what) => {
  assert.equal(typeof l?.tr, "string", `${what}: Turkish missing`);
  assert.equal(typeof l?.en, "string", `${what}: English missing`);
  assert.ok(l.tr.trim() && l.en.trim(), `${what}: empty text`);
};
const unique = (ids, what) => {
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `${what}: "${id}" appears twice`);
    seen.add(id);
  }
};

test("nine worlds, each with a name, bar and greeting in both languages", () => {
  assert.equal(WORLDS.length, 9);
  unique(WORLD_IDS, "world ids");
  for (const w of WORLDS) for (const k of ["name", "tagline", "intro", "collection", "bar", "greeting"]) both(w[k], `${w.id}.${k}`);
});

test("ingredients: unique ids, sane numbers, both languages", () => {
  assert.ok(INGREDIENTS.length >= 211);
  unique(INGREDIENTS.map((i) => i.id), "ingredient ids");
  for (const i of INGREDIENTS) {
    both(i.name, i.id);
    assert.ok(i.abv >= 0 && i.abv <= 1, `${i.id}: abv ${i.abv} is a fraction 0..1`);
    assert.ok(i.sugar >= 0 && i.sugar <= 100, `${i.id}: sugar ${i.sugar} g/100 ml`);
    assert.ok(i.acid >= 0 && i.acid <= 10, `${i.id}: acid ${i.acid} %`);
    assert.match(i.color, HEX, `${i.id}: colour`);
    for (const [k, v] of Object.entries(i.profile)) assert.ok(v >= 0 && v <= 5, `${i.id}: profile.${k} = ${v}`);
    for (const s of i.swaps ?? []) assert.ok(ingredientById(s), `${i.id}: swap "${s}" does not exist`);
    if (i.world) assert.ok(WORLD_IDS.includes(i.world), `${i.id}: world "${i.world}"`);
    if (i.zero) assert.ok(i.abv <= 0.005, `${i.id}: marked alcohol-free but abv ${i.abv}`);
  }
});

test("cocktails: unique ids, every part, garnish, family, parent and world exists", () => {
  unique(COCKTAILS.map((c) => c.id), "cocktail ids");
  const roots = ROOTS.map((r) => r.id);
  const moods = MOODS.map((m) => m.id);
  for (const c of COCKTAILS) {
    both(c.name, c.id);
    both(c.story, `${c.id}.story`);
    assert.ok(c.world === "all" || WORLD_IDS.includes(c.world), `${c.id}: world "${c.world}"`);
    assert.ok(roots.includes(c.root), `${c.id}: family "${c.root}"`);
    assert.ok(c.garnish === "none" || GARNISHES[c.garnish], `${c.id}: garnish "${c.garnish}"`);
    if (c.parent) assert.ok(COCKTAILS.some((p) => p.id === c.parent), `${c.id}: parent "${c.parent}"`);
    assert.ok(c.parts.length > 0, `${c.id}: no ingredients`);
    for (const p of c.parts) {
      assert.ok(ingredientById(p.id), `${c.id}: ingredient "${p.id}" does not exist`);
      assert.ok(p.ml >= 0 && p.ml <= 400, `${c.id}: ${p.id} ${p.ml} ml`);
    }
    for (const m of c.moods) assert.ok(moods.includes(m), `${c.id}: mood "${m}"`);
  }
});

test("every world shows every recipe, and has its own signatures with two alcohol-free ones", () => {
  const classics = COCKTAILS.filter((c) => c.world === "all");
  assert.ok(classics.length >= 21);
  for (const w of WORLD_IDS) {
    const seen = allCocktails(w);
    assert.ok(classics.every((c) => seen.includes(c)), `${w}: a classic is missing`);
    // no world lock (roadmap 0.5): the other worlds' signatures are there too
    assert.ok(COCKTAILS.every((c) => seen.includes(c)), `${w}: a recipe is missing`);
    const own = signaturesOf(w);
    assert.ok(own.length >= 6, `${w}: ${own.length} signatures`);
    assert.ok(own.filter(isZeroCocktail).length >= 2, `${w}: fewer than two alcohol-free signatures`);
  }
});

test("the Cocktail Book: every page exists and has its leaf", () => {
  const pages = [...BOOK_FROM_SITE, ...BOOK_EXTRAS.map((x) => x.id)];
  unique(pages, "book pages");
  for (const id of BOOK_FROM_SITE) assert.ok(COCKTAILS.some((c) => c.id === id), `book: "${id}" is not a site cocktail`);
  for (const x of BOOK_EXTRAS) {
    assert.ok(!COCKTAILS.some((c) => c.id === x.id), `book extra "${x.id}" is also a site cocktail`);
    assert.match(x.color, HEX, `${x.id}: colour`);
    assert.ok(x.garnish === "none" || GARNISHES[x.garnish], `${x.id}: garnish "${x.garnish}"`);
    assert.ok(x.recipe.length > 0, `${x.id}: no recipe`);
  }
  for (const id of pages) assert.ok(BOOK_DETAIL[id], `book: "${id}" has no leaf (bookDetail*.ts)`);
  for (const id of Object.keys(BOOK_DETAIL)) assert.ok(pages.includes(id), `book leaf "${id}" belongs to no page`);
  for (const id of Object.keys(BOOK_PHOTOS)) assert.ok(pages.includes(id), `book photo "${id}" belongs to no page`);
});
