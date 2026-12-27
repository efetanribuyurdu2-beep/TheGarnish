/**
 * Layered drinks (roadmap 1.8): how heavy a pour is, the order it goes in, and whether
 * one layer will sit on the next.
 *
 * A liquid's density is estimated from what the cellar already knows of it: alcohol makes
 * it lighter (the water–ethanol curve at 20 °C) and sugar heavier (each gram of sucrose in
 * 100 ml adds 0.0037 g/ml: its mass less the water it displaces, 1 − 1/1.59). Cream and
 * cream liqueurs are not a sugar solution, so they carry a measured value. The numbers are
 * estimates, a few hundredths either way, which is why a boundary is judged in steps, not
 * as a promise.
 */
import { ingredientById } from "./data/ingredients";
import type { Cocktail } from "./types";

/** Water–ethanol density, g/ml at 20 °C, by alcohol by volume. */
const EW: [number, number][] = [[0, 0.998], [0.1, 0.985], [0.2, 0.973], [0.3, 0.962], [0.4, 0.948], [0.5, 0.93], [0.6, 0.909], [0.7, 0.886], [0.8, 0.863], [0.9, 0.835], [1, 0.789]];
const SUGAR = 0.0037;

/** Liquids that are not sugar and alcohol in water: fat makes them lighter than their sugar says. */
const MEASURED: Record<string, number> = { cream: 0.994, "coconut-milk": 1.0, baileys: 1.07, coconut: 1.05, "condensed-milk": 1.29 };

/** Things that cannot be a layer: foams, leaves, bubbles. */
const NOT_A_LAYER = new Set(["egg-white", "aquafaba", "mint", "basil"]);
/** What sparkles: poured last, never shaken, no layer. */
export const FIZZY = new Set(["soda", "tonic", "ginger-beer", "ginger-ale", "cola", "lemonade", "pink-tonic", "kombucha", "kvass", "champagne", "prosecco", "sparkling-rose", "zero-sparkling", "lager", "wheat-beer", "stout", "cider", "zero-beer", "zero-stout"]);
/** Beers wear a head of foam. */
export const BEERS = new Set(["lager", "wheat-beer", "stout", "zero-beer", "zero-stout"]);
const CREAMY = new Set(["cream", "coconut-milk", "baileys", "coconut", "ayran", "condensed-milk"]);

function ethanolWater(abv: number): number {
  for (let i = 1; i < EW.length; i++) {
    const [a1, d1] = EW[i];
    if (abv <= a1) {
      const [a0, d0] = EW[i - 1];
      return d0 + ((d1 - d0) * (abv - a0)) / (a1 - a0);
    }
  }
  return EW[EW.length - 1][1];
}

/** Estimated density in g/ml, or undefined for an unknown ingredient. */
export function densityOf(id: string): number | undefined {
  if (MEASURED[id] !== undefined) return MEASURED[id];
  const i = ingredientById(id);
  if (!i) return undefined;
  return Math.round((ethanolWater(i.abv) + SUGAR * i.sugar) * 1000) / 1000;
}

export const canLayer = (id: string) => !NOT_A_LAYER.has(id) && !FIZZY.has(id) && !!ingredientById(id);

/** How a layer sits on the one below it. */
export type Hold = "easy" | "spoon" | "risky" | "mixes";
/** easy: pour gently and it stays; spoon: over the back of a bar spoon; risky: spoon and luck; mixes: it will not hold. */
export const holdFor = (difference: number): Hold => (difference >= 0.04 ? "easy" : difference >= 0.02 ? "spoon" : difference >= 0.01 ? "risky" : "mixes");

export interface LayerLine { id: string; ml: number; density: number }
export interface Boundary { lower: string; upper: string; difference: number; hold: Hold }
export interface LayerPlan {
  /** Bottom first: the order to pour. */
  order: LayerLine[];
  /** Between each layer and the one above it, bottom first. */
  boundaries: Boundary[];
  /** The weakest boundary decides the drink. */
  hold: Hold;
  /** Cream meeting something sour curdles; bubbles stir the layers; a foam or a leaf is no layer. */
  warnings: ("curdle" | "fizz" | "not-a-layer")[];
  /** The order given was not the order to pour. */
  reordered: boolean;
  /** Dashes and drops (3 ml or less): no layer of their own, they fall through or sit where they land. */
  drops: string[];
  ml: number;
}

const RANK: Record<Hold, number> = { easy: 3, spoon: 2, risky: 1, mixes: 0 };

/** Orders the pours heaviest first and judges every boundary. Unknown ingredients are left out. */
export function planLayers(lines: { id: string; ml: number }[]): LayerPlan {
  const warnings = new Set<LayerPlan["warnings"][number]>();
  const known: LayerLine[] = [];
  const drops: string[] = [];
  for (const l of lines) {
    if (l.ml > 0 && l.ml <= 3) {
      drops.push(l.id);
      continue;
    }
    if (FIZZY.has(l.id)) warnings.add("fizz");
    if (NOT_A_LAYER.has(l.id)) {
      warnings.add("not-a-layer");
      continue;
    }
    const density = densityOf(l.id);
    if (density !== undefined) known.push({ id: l.id, ml: l.ml, density });
  }
  const order = [...known].sort((a, b) => b.density - a.density);
  const reordered = order.some((l, i) => l !== known[i]);
  const boundaries: Boundary[] = [];
  for (let i = 1; i < order.length; i++) {
    const difference = Math.round((order[i - 1].density - order[i].density) * 1000) / 1000;
    boundaries.push({ lower: order[i - 1].id, upper: order[i].id, difference, hold: holdFor(difference) });
  }
  const sour = known.some((l) => (ingredientById(l.id)?.acid ?? 0) >= 1.5);
  if (sour && known.some((l) => CREAMY.has(l.id))) warnings.add("curdle");
  const hold = boundaries.reduce<Hold>((w, b) => (RANK[b.hold] < RANK[w] ? b.hold : w), "easy");
  return { order, boundaries, hold, warnings: [...warnings], reordered, drops, ml: known.reduce((s, l) => s + l.ml, 0) };
}

/**
 * A layered drink's bands for its glass, bottom first, in the ingredients' own colours.
 * `parts` = the version poured (the 0% stand-ins settle in their own order too).
 */
export function layersOf(c: Pick<Cocktail, "method" | "parts">, parts: { id: string; ml: number }[] = c.parts): { color: string; ml: number }[] | undefined {
  if (c.method !== "layer") return undefined;
  return planLayers(parts).order.flatMap((x) => {
    const i = ingredientById(x.id);
    return i && x.ml > 0 ? [{ color: i.color, ml: x.ml }] : [];
  });
}

/** The bands of a layered drink between the liquid's bottom and top, each as tall as its share. */
export function layerBands(layers: { color: string; ml: number }[], top: number, bottom: number) {
  const total = layers.reduce((a, b) => a + b.ml, 0) || 1;
  let y = bottom;
  return layers.map((b) => {
    const h = ((bottom - top) * b.ml) / total;
    y -= h;
    return { color: b.color, y, h };
  });
}
