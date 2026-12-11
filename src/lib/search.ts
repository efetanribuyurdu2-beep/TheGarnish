import { ROOTS } from "@/data/cocktails";
import { CATEGORY_LABEL, INGREDIENTS, ingredientById } from "@/data/ingredients";
import { JA } from "@/data/ja";
import { worldById } from "@/data/worlds";
import { seasonById } from "./seasons";
import type { Cocktail, Ingredient } from "./types";

/**
 * Search across every world (roadmap 0.5). One box finds a drink by its name in
 * Turkish, English or Japanese, by what is in it, by the world or bar it comes
 * from and by its family; and the cellar's bottles by name. Pure, so the tests
 * run it in plain Node.
 */

/** Lower case, no accents, no Turkish dots, no apostrophes: "Kına" meets "kina", "Glögg" "glogg", "Piña" "pina", "Bee's" "bees", "İ" and "I" "i". */
export function fold(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ı/g, "i")
    .replace(/ø/g, "o")
    .replace(/æ/g, "ae")
    .replace(/œ/g, "oe")
    .replace(/ß/g, "ss")
    .replace(/['’`]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

type Hay = { names: string[]; ings: string[]; around: string[] };

const cache = new WeakMap<Cocktail, Hay>();

function hayOf(c: Cocktail): Hay {
  let h = cache.get(c);
  if (h) return h;
  const ings = c.parts.flatMap((p) => {
    const i = ingredientById(p.id);
    return i ? [i.name.tr, i.name.en] : [];
  });
  const around: string[] = [];
  if (c.world !== "all") {
    const w = worldById(c.world);
    around.push(w.name.en, w.bar.tr, w.bar.en, w.collection.tr, w.collection.en);
  }
  if (c.season) {
    const s = seasonById(c.season);
    if (s) around.push(s.name.tr, s.name.en);
  }
  const root = ROOTS.find((r) => r.id === c.root);
  if (root) around.push(root.name.tr, root.name.en);
  h = {
    names: [c.name.tr, c.name.en, JA[c.id] ?? ""].filter(Boolean).map(fold),
    ings: ings.map(fold),
    around: around.map(fold),
  };
  cache.set(c, h);
  return h;
}

/** How well one word of the query meets a field: the start of a word beats the middle of one. */
const meet = (fields: string[], tok: string, start: number, inside: number) => {
  let best = 0;
  for (const f of fields) {
    if (` ${f}`.includes(` ${tok}`)) return start;
    if (f.includes(tok)) best = inside;
  }
  return best;
};

/** A drink's score for a query (0 = no match): every word of the query must be found somewhere. */
export function scoreCocktail(c: Cocktail, query: string): number {
  const q = fold(query);
  if (!q) return 1;
  const h = hayOf(c);
  let total = 0;
  for (const tok of q.split(" ")) {
    const s = Math.max(meet(h.names, tok, 6, 2.5), meet(h.ings, tok, 3, 1.5), meet(h.around, tok, 1.5, 0));
    if (!s) return 0;
    total += s;
  }
  if (h.names.includes(q)) total += 20;
  else if (h.names.some((n) => n.startsWith(q))) total += 10;
  return total;
}

/** The drinks that match, best first; ties keep the list's own order (this world first, see `allCocktails`). */
export function searchCocktails(list: Cocktail[], query: string): Cocktail[] {
  if (!fold(query)) return list;
  return list
    .map((c, i) => ({ c, i, s: scoreCocktail(c, query) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.c);
}

/** Bottles in the cellar whose name (or kind) matches, best first. */
export function searchIngredients(query: string, limit = 8): Ingredient[] {
  const q = fold(query);
  if (!q) return [];
  const toks = q.split(" ");
  return INGREDIENTS.map((ing, i) => {
    const names = [fold(ing.name.tr), fold(ing.name.en)];
    const kind = [fold(CATEGORY_LABEL[ing.category].tr), fold(CATEGORY_LABEL[ing.category].en)];
    let s = 0;
    for (const tok of toks) {
      const t = Math.max(meet(names, tok, 6, 2.5), meet(kind, tok, 1, 0));
      if (!t) return { ing, i, s: 0 };
      s += t;
    }
    if (names.includes(q)) s += 20;
    else if (names.some((n) => n.startsWith(q))) s += 10;
    return { ing, i, s };
  })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.ing);
}
