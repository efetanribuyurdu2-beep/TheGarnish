// The automatic check every drink passes (content wave 1.7). Two halves:
//  · form: the recipe is whole (known bottles and garnish, both languages, a parent that exists…)
//  · balance: analyse() lands where real drinks of its kind land. One ratio cannot judge every
//    drink (a Margarita is tarter than a Daiquiri, a Piña Colada sweeter), so each kind has a
//    window drawn around the classics measured by the same engine, and the glass must hold it.
// A finding is an "error" (the test refuses it) or a "warn" (printed by `npm run check-drinks`).
import { analyse, type Analysis } from "./balance";
import { ingredientById } from "./data/ingredients";
import { planLayers } from "./layers";
import type { Cocktail, Glass } from "./types";
import { isZeroCocktail, pour } from "./zero";

export type Level = "error" | "warn";
export interface Finding { level: Level; rule: string; msg: string }

/** Room for the finished drink, ml, with its usual ice (world vessels drawn larger than life). */
export const ROOM: Record<Glass, number> = {
  coupe: 200, martini: 200, nicknora: 150, rocks: 240, highball: 320, flute: 190, mug: 380,
  tiki: 420, wine: 380, fincan: 160, istikan: 200, raki: 240, ochoko: 140, masu: 180,
  teacup: 200, orb: 240, beaker: 220, flask: 220, coconut: 420, pineapple: 450, ryumka: 140,
  kuksa: 240, iceglass: 200, kylix: 200, terracotta: 280, toddy: 300, shot: 90,
  julep: 300, hurricane: 420, snifter: 160, glencairn: 150, beer: 420,
};

/** A drink's kind, as the windows know it. */
export type Kind = "short-sour" | "long-sour" | "spirit" | "long" | "creamy" | "zero" | "shot" | "beer";

const TALL: Glass[] = ["highball", "mug", "tiki", "hurricane", "wine", "coconut", "pineapple", "toddy", "raki", "terracotta", "beer"];
const BEER = new Set(["lager", "wheat-beer", "stout", "cider"]);

export function kindOf(c: Cocktail, a: Analysis): Kind {
  if (c.glass === "shot") return "shot";
  if (isZeroCocktail(c)) return "zero";
  // beer or cider is most of it: weaker than any cocktail, and right so
  if (c.parts.reduce((s, p) => s + (BEER.has(p.id) ? p.ml : 0), 0) >= a.volume * 0.45) return "beer";
  const topped = c.parts.some((p) => p.top);
  // stirred and built spirit drinks: their acid comes from wine, not citrus (Bamboo, Adonis)
  if (c.root === "martini" || c.root === "oldfashioned") return topped ? "long" : "spirit";
  if (c.root === "flip" || c.parts.some((p) => ["cream", "coconut", "coconut-milk", "baileys"].includes(p.id))) return "creamy";
  if (a.style === "sour") return topped || TALL.includes(c.glass) || a.finalVolume >= 200 ? "long-sour" : "short-sour";
  return a.style === "spirit" ? "spirit" : "long";
}

interface Window { abv: [number, number]; sugar: [number, number]; acid?: [number, number]; ratio?: [number, number] }

// % ABV, g sugar per 100 ml, % acid, sugar ÷ acid (g per 1 % acid): all after dilution, as the
// engine measures them. The ratio is judged only where citrus is the backbone (acid ≥ 0.45 %):
// a drink soured by orange or pineapple (Blood and Sand, French Martini) is judged by strength
// and sugar. Built drinks over crushed ice read tarter than they taste (the engine dilutes a
// build by a fifth), hence the acid ceilings.
export const WINDOWS: Record<Kind, Window> = {
  "short-sour": { abv: [9, 22], sugar: [2.5, 13], acid: [0.25, 1.35], ratio: [4, 18] },
  "long-sour": { abv: [4, 20], sugar: [0.1, 14], acid: [0.25, 1.5], ratio: [1.5, 27] },
  spirit: { abv: [11, 36], sugar: [0, 11] },
  long: { abv: [4, 16], sugar: [0, 13] },
  creamy: { abv: [5, 22], sugar: [3, 18] },
  zero: { abv: [0, 0.5], sugar: [0, 19], acid: [0, 1.6] },
  beer: { abv: [2, 11], sugar: [0, 10], acid: [0, 0.9] },
  // a small glass sipped slowly: liqueurs make it sweeter than a cocktail, never stronger than a spirit drink
  shot: { abv: [0, 30], sugar: [0, 42], acid: [0, 1.8] },
};

/** Above this a spirit drink is flagged (warn): built ones are sipped as the ice melts. */
export const STRONG = 32;

const fmt = (x: number, d = 1) => x.toFixed(d);

function windowFindings(kind: Kind, a: Analysis, level: Level, label = ""): Finding[] {
  const w = WINDOWS[kind];
  const out: Finding[] = [];
  const abv = a.abv * 100, ratio = a.sugar / Math.max(a.acid, 0.01);
  const off = (name: string, v: number, [lo, hi]: [number, number], unit: string, d = 1) =>
    (v < lo || v > hi) && out.push({ level, rule: `${kind}.${name}`, msg: `${label}${name} ${fmt(v, d)}${unit} outside ${lo}–${hi}${unit} for a ${kind}` });
  off("abv", abv, w.abv, "%");
  off("sugar", a.sugar, w.sugar, " g/100ml");
  if (w.ratio && a.acid >= 0.45) off("sugar:acid", ratio, w.ratio, "");
  if (w.acid) off("acid", a.acid, w.acid, "%", 2);
  return out;
}

/** Everything wrong or doubtful about one drink. `ids` = every drink's id (for parents). */
export function checkCocktail(c: Cocktail, ids: Set<string>, garnishes: Record<string, unknown>): Finding[] {
  const out: Finding[] = [];
  const err = (rule: string, msg: string) => out.push({ level: "error", rule, msg });
  const warn = (rule: string, msg: string) => out.push({ level: "warn", rule, msg });

  // form
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.id)) err("id", `id "${c.id}" is not lower-case words joined by -`);
  for (const k of ["name", "origin", "story"] as const) if (!c[k]?.tr?.trim() || !c[k]?.en?.trim()) err(k, `${k} needs Turkish and English`);
  if (c.story && (c.story.tr.length > 320 || c.story.en.length > 320)) warn("story", "story longer than 320 characters (it is one or two sentences)");
  if (!(c.garnish in garnishes)) err("garnish", `unknown garnish "${c.garnish}"`);
  if (!c.moods.length || c.moods.length > 4) err("moods", `${c.moods.length} moods (1–4)`);
  if (c.parent && !ids.has(c.parent)) err("parent", `parent "${c.parent}" is not a drink`);
  if (c.parent === c.id) err("parent", "its own parent");
  if (c.parts.length < 2) err("parts", "fewer than two parts");
  const seen = new Set<string>();
  c.parts.forEach((p, i) => {
    if (!ingredientById(p.id)) err("parts", `unknown ingredient "${p.id}"`);
    if (seen.has(p.id)) err("parts", `"${p.id}" twice`);
    seen.add(p.id);
    if (!(p.ml >= 0) || p.ml > 240) err("parts", `${p.id}: ${p.ml} ml`);
    // order on the page only: the guide pours what sparkles last anyway
    if (p.top && c.parts.slice(i + 1).some((q) => !q.top)) warn("parts", `"${p.id}" is listed as a top-up before other parts`);
    if (p.top && ["shake", "dryshake", "stir", "blend"].includes(c.method) && ingredientById(p.id)?.category !== "wine" && !["soda", "tonic", "ginger-beer", "ginger-ale", "cola", "lemonade", "pink-tonic", "kombucha"].includes(p.id)) warn("parts", `"${p.id}" is topped on a ${c.method}n drink`);
  });
  if (c.method === "blend" && c.ice === "none") warn("ice", "blended without ice");
  if (out.some((f) => f.level === "error" && f.rule === "parts")) return out;

  // balance, as poured
  const a = analyse(c.parts, c.method);
  const kind = kindOf(c, a);
  out.push(...windowFindings(kind, a, "error"));
  if (kind === "spirit" && a.abv * 100 > STRONG) warn("strong", `${fmt(a.abv * 100)}% ABV: strong even for a spirit drink`);
  const room = ROOM[c.glass];
  if (a.finalVolume > room) err("glass", `${Math.round(a.finalVolume)} ml does not fit a ${c.glass} (${room} ml)`);
  if (a.finalVolume < (kind === "shot" ? 25 : 55)) err("glass", `only ${Math.round(a.finalVolume)} ml`);
  if (kind !== "shot" && c.method === "layer") err("glass", "a layered drink outside a shot glass");

  // a layered drink: written in the order it is poured, and every layer holds on the one below
  if (c.method === "layer") {
    const plan = planLayers(c.parts);
    if (plan.reordered) err("layer", `pour order should be ${plan.order.map((x) => x.id).join(" → ")}`);
    for (const b of plan.boundaries) if (b.hold === "mixes") err("layer", `${b.upper} will not hold on ${b.lower} (${b.difference} g/ml)`);
    if (plan.warnings.includes("curdle")) err("layer", "cream meets something sour: it curdles");
    if (plan.warnings.includes("fizz") || plan.warnings.includes("not-a-layer")) err("layer", "bubbles, a foam or a leaf cannot be a layer");
  }

  // the 0% version: alcohol-free and still a drink (a warning: stand-ins are approximate)
  if (!isZeroCocktail(c)) {
    const z = pour(c, true);
    const az = analyse(z.parts, c.method);
    if (az.abv >= 0.005) err("zero", `0% version is ${fmt(az.abv * 100)}% ABV`);
    if (kind !== "shot") out.push(...windowFindings("zero", az, "warn", "0%: ").filter((f) => f.rule !== "zero.abv"));
    else if (c.method === "layer" && planLayers(z.parts).hold === "mixes") warn("layer", "0%: the stand-ins will not hold as layers");
  }
  return out;
}

/** Every finding for a list of drinks, keyed by id. */
export function checkAll(list: Cocktail[], garnishes: Record<string, unknown>): Map<string, Finding[]> {
  const ids = new Set(list.map((c) => c.id));
  const out = new Map<string, Finding[]>();
  const twice = new Set<string>();
  const names = new Map<string, string>();
  for (const c of list) {
    const f = checkCocktail(c, ids, garnishes);
    if (twice.has(c.id)) f.push({ level: "error", rule: "id", msg: "id used twice" });
    twice.add(c.id);
    const key = c.name.en.toLowerCase();
    if (names.has(key)) f.push({ level: "error", rule: "name", msg: `same English name as ${names.get(key)}` });
    else names.set(key, c.id);
    out.set(c.id, f);
  }
  return out;
}
