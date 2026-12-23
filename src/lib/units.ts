import type { Lang } from "@/core/types";

/**
 * Measures (Barım 2.0, roadmap 1.6). Every recipe is written in millilitres; the visitor reads it
 * in ml, US fluid ounces or centilitres (`prefs.unit`, also in the `garnish` cookie so the server
 * draws the page in it). Ounces are written as a bartender writes them: in quarters (¾ oz,
 * 1½ oz), halves from 4 oz up, and teaspoons for the small pours a quarter ounce would bend.
 */
export type Unit = "ml" | "oz" | "cl";
export const UNITS: Unit[] = ["ml", "oz", "cl"];
export const isUnit = (x: unknown): x is Unit => x === "ml" || x === "oz" || x === "cl";

export const OZ = 29.5735; // ml in a US fluid ounce
export const TSP = 4.92892; // ml in a US teaspoon (a bar spoon is about the same)

const FRACTION: Record<number, string> = { 0.25: "¼", 0.5: "½", 0.75: "¾" };

/** 1.75 → "1¾", 0.5 → "½", 3 → "3" (quarters only). */
export function quarters(x: number): string {
  const q = Math.round(x * 4) / 4;
  const whole = Math.floor(q);
  const frac = FRACTION[q - whole] ?? "";
  return whole === 0 && frac ? frac : `${whole}${frac}`;
}

/** Plain decimals as the ml lines are written: 22.5, 2.25, 45. */
const decimals = (x: number, places: number) => String(Math.round(x * 10 ** places) / 10 ** places);

/** How an amount reads in ounces: whole quarters, halves from 4 oz, or teaspoons for small pours. */
export function ounces(ml: number): { n: string; tsp: boolean } {
  const oz = ml / OZ;
  if (oz < 0.5) {
    const q = Math.round(oz * 4) / 4;
    // a quarter ounce only when it is close (7.5 ml is ¼ oz; 10 ml is 2 tsp, not ¼ or ½)
    if (q > 0 && Math.abs(oz - q) / oz <= 0.08) return { n: quarters(q), tsp: false };
    const t = Math.max(0.5, Math.round((ml / TSP) * 2) / 2);
    return { n: t % 1 ? `${Math.floor(t) || ""}½` : String(t), tsp: true };
  }
  if (oz >= 4) {
    const h = Math.round(oz * 2) / 2;
    return { n: quarters(h), tsp: false };
  }
  return { n: quarters(oz), tsp: false };
}

/** The number alone, for a line on a drawing: "22.5", "¾", "2.25". */
export function qty(ml: number, unit: Unit): string {
  if (unit === "oz") {
    const o = ounces(ml);
    return o.tsp ? `${o.n} tsp` : o.n;
  }
  if (unit === "cl") return decimals(ml / 10, 2);
  return decimals(ml, 1);
}

/** The amount with its unit: "22.5 ml", "¾ oz", "2 tsp" / "2 çay kaşığı", "2.25 cl". */
export function inUnit(ml: number, unit: Unit, lang: Lang): string {
  if (unit === "oz") {
    const o = ounces(ml);
    return o.tsp ? `${o.n} ${lang === "tr" ? "çay kaşığı" : "tsp"}` : `${o.n} oz`;
  }
  const n = String(qty(ml, unit));
  return `${lang === "tr" ? n.replace(".", ",") : n} ${unit}`;
}

/** The size of a jigger's cup in the unit: 30 ml = "1 oz" = "3 cl" (a 1/2 oz jigger is the same tool). */
export function cupLabel(cup: 30 | 60, unit: Unit): string {
  if (unit === "oz") return `${cup / 30} oz`;
  if (unit === "cl") return `${cup / 10} cl`;
  return `${cup} ml`;
}

/** The unit's own name, for the switch. */
export const UNIT_LABEL: Record<Unit, string> = { ml: "ml", oz: "oz", cl: "cl" };

/** a share as it is written: "%16,1" in Turkish, "16.1%" in English (`x` 0–1) */
export function pct(x: number, lang: Lang, d = 0): string {
  const n = (x * 100).toFixed(d);
  return lang === "tr" ? `%${n.replace(".", ",")}` : `${n}%`;
}
