import type { Cocktail, IngredientCategory, L } from "@/core/types";
import { INGREDIENTS, ingredientById } from "@/core/data/ingredients";
import { pour } from "@/core/zero";

/**
 * Barım 2.0 (roadmap 1.6): what the visitor's shelf makes, what to buy next and the shopping list.
 * Pure: the page passes the drinks (allCocktails), what is owned and the 0% switch.
 *
 * "Sıradaki şişe" ranks every ingredient not owned by what it does for this shelf: the drinks it
 * completes now (+14 tarif), then the drinks it brings within one ingredient, then how many drinks
 * use it at all (which is all an empty shelf has to go on). Bottles (spirits, liqueurs, wine,
 * bitters) and the kitchen (citrus, syrups, mixers, the rest) are ranked apart: a lime is not
 * a purchase to plan, but it does open drinks.
 */

const l = (tr: string, en: string): L => ({ tr, en });

export interface BarDrink {
  c: Cocktail;
  need: string[]; // ingredient ids still missing (the version poured: 0% stand-ins when zero)
}

/** Each drink with what it still needs from this shelf. */
export function needsOf(list: Cocktail[], owned: Iterable<string>, zero: boolean): BarDrink[] {
  const have = new Set(owned);
  return list.map((c) => ({ c, need: [...new Set(pour(c, zero).parts.map((p) => p.id))].filter((id) => !have.has(id)) }));
}

export const BOTTLE_CATS: IngredientCategory[] = ["spirit", "liqueur", "wine", "bitters"];
export const isBottle = (id: string) => BOTTLE_CATS.includes(ingredientById(id)?.category ?? "other");

export interface NextBottle {
  id: string;
  unlocks: Cocktail[]; // drinks this one completes now
  closer: Cocktail[]; // drinks it leaves one ingredient away
  uses: number; // drinks that need it at all
  score: number;
}

/** Every ingredient the drinks need, best first. `kind` keeps bottles or the kitchen only. */
export function nextBottles(rows: BarDrink[], kind?: "bottle" | "kitchen"): NextBottle[] {
  const acc = new Map<string, NextBottle>();
  for (const { c, need } of rows)
    for (const id of need) {
      const e = acc.get(id) ?? { id, unlocks: [], closer: [], uses: 0, score: 0 };
      e.uses += 1;
      if (need.length === 1) e.unlocks.push(c);
      else if (need.length === 2) e.closer.push(c);
      acc.set(id, e);
    }
  return [...acc.values()]
    .filter((e) => ingredientById(e.id) && (!kind || (kind === "bottle") === isBottle(e.id)))
    .map((e) => ({ ...e, score: e.unlocks.length + 0.3 * e.closer.length + 0.02 * e.uses }))
    .sort((a, b) => b.score - a.score || b.uses - a.uses || a.id.localeCompare(b.id));
}

/** The drinks that need nothing but these: what buying all of them opens. */
export function opens(rows: BarDrink[], ids: Iterable<string>): Cocktail[] {
  const buy = new Set(ids);
  return rows.filter((r) => r.need.length > 0 && r.need.every((id) => buy.has(id))).map((r) => r.c);
}

/**
 * Two bottles that open more together than either alone ("cin ve kırmızı vermut: +9"), from the
 * best `pool` candidates. Only worth showing when the pair opens at least two more drinks than
 * the best single one.
 */
export function bestPair(rows: BarDrink[], candidates: NextBottle[], pool = 14): { ids: [string, string]; opens: Cocktail[] } | null {
  const top = candidates.slice(0, pool);
  const single = Math.max(0, ...top.map((x) => x.unlocks.length));
  let best: { ids: [string, string]; opens: Cocktail[] } | null = null;
  for (let i = 0; i < top.length; i++)
    for (let j = i + 1; j < top.length; j++) {
      const ids: [string, string] = [top[i].id, top[j].id];
      const got = opens(rows, ids);
      // it must need both: a pair whose drinks all come from one of them is just that one
      const both = got.filter((c) => rows.find((r) => r.c === c)!.need.length === 2).length;
      if (both > 0 && got.length > (best?.opens.length ?? 0)) best = { ids, opens: got };
    }
  return best && best.opens.length >= single + 2 ? best : null;
}

// ─────────────────────────────── the shopping list

const KNOWN = new Set(INGREDIENTS.map((i) => i.id));

/** The list as saved: known ingredient ids, each once, in the order they were added (at most 200). */
export function cleanShopping(x: unknown): string[] {
  if (!Array.isArray(x)) return [];
  return [...new Set(x.filter((id): id is string => typeof id === "string" && KNOWN.has(id)))].slice(0, 200);
}

/** Adds ids to the list (the ones already owned or listed are left out). */
export function addToList(list: string[], ids: string[], owned: Iterable<string>): string[] {
  const have = new Set(owned);
  return cleanShopping([...list, ...ids.filter((id) => !have.has(id))]);
}

const ORDER: IngredientCategory[] = ["spirit", "liqueur", "wine", "bitters", "syrup", "citrus", "mixer", "other"];

/** The list in shop order: bottles first, then the kitchen, each as it was added. */
export function shopOrder(list: string[]): string[] {
  const cat = (id: string) => ORDER.indexOf(ingredientById(id)?.category ?? "other");
  return list.map((id, i) => ({ id, i })).sort((a, b) => cat(a.id) - cat(b.id) || a.i - b.i).map((x) => x.id);
}

/** "Etikette … yazsın, %40–47 arası." of a longer label guide: the line fits a shopping list. */
export const firstSentence = (s: string) => s.match(/^.+?[.!?](?=\s|$)/)?.[0].replace(/\.$/, "") ?? s;

/** The list as plain text to send or paste: a title, then one line per item with what to look for. */
export function listText(list: string[], lang: "tr" | "en", title: string): string {
  const lines = shopOrder(list).map((id) => {
    const ing = ingredientById(id)!;
    return `☐ ${ing.name[lang]}${ing.choose ? ` (${firstSentence(ing.choose[lang])})` : ""}`;
  });
  return [title, "", ...lines].join("\n");
}

// ─────────────────────────────── quick starts for an empty shelf

export interface Shelf {
  id: string;
  name: L;
  line: L;
  ids: string[];
  zero?: boolean; // the alcohol-free shelf
}

export const SHELVES: Shelf[] = [
  { id: "kitchen", name: l("Mutfakta olanlar", "In the kitchen"), line: l("Limon, misket limonu, şurup, soda, yumurta, nane.", "Lemons, limes, syrup, soda, eggs, mint."), ids: ["lemon", "lime", "simple", "honey", "soda", "egg-white", "mint", "orange"] },
  { id: "classic", name: l("Klasik ev barı", "The classic home bar"), line: l("Dokuz şişe; kanonun yarısı.", "Nine bottles; half the canon."), ids: ["gin", "bourbon", "white-rum", "vodka", "sweet-vermouth", "dry-vermouth", "campari", "cointreau", "angostura"] },
  { id: "aperitivo", name: l("Aperitivo", "Aperitivo"), line: l("Acı, köpük ve portakal.", "Bitter, bubbles and orange."), ids: ["campari", "aperol", "sweet-vermouth", "prosecco", "soda", "gin", "orange"] },
  { id: "tiki", name: l("Tiki rafı", "The tiki shelf"), line: l("Romlar, badem, ananas.", "Rums, almond, pineapple."), ids: ["white-rum", "dark-rum", "lime", "pineapple", "orgeat", "falernum", "grenadine", "demerara", "angostura"] },
  { id: "zero", name: l("Alkolsüz raf", "The alcohol-free shelf"), line: l("Damıtılmış 0% içkiler ve tonik.", "Distilled 0% spirits and tonic."), ids: ["zero-gin", "zero-whisky", "zero-aperitivo", "zero-sparkling", "zero-dry", "zero-bitters", "tonic", "soda", "lime", "lemon", "simple"], zero: true },
];
