import type { Ice } from "@/core/types";
import { icePlaces } from "@/lib/stage/icePlaces";

/** a garnish that floats lies on the drink; the others hang on the rim or stand in the glass */
export const FLOATS = new Set(["cherry", "coffee-beans", "rose-petal", "cherry-blossom", "star-anise", "sumac", "nutmeg", "pistachio", "pomegranate", "lingonberry"]);
/** what stands in the glass by its stem */
const STEMS = new Set(["mint", "basil", "shiso", "rosemary", "spruce", "pineapple-leaf"]);
/** where the leaves end and the stem begins (shares of the picture): there it goes into the ice */
const NECK: Record<string, [number, number]> = { mint: [0.5, 0.775], basil: [0.485, 0.75], "pineapple-leaf": [0.505, 0.745] };
/** a garnish's picture is as wide as its vessel's, and this much of that high */
export const GARNISH_H = 0.87;

/**
 * Where a garnish's picture lies over a vessel `w` × `h` large, and how much of it is seen from the top (the rest is in the
 * ice, or behind the front of a cup you cannot see into). One place for the bar, the snapshots and the share card.
 */
export function garnishPlace(
  id: string,
  o: number[],
  v: { p: number[][]; rim: number[]; clear: boolean },
  ice: Ice,
  n: number,
  lv: number,
  w: number,
  h: number,
): { left: number; top: number; cut: number } {
  const mouth = v.p[40];
  const pack = ice === "crushed" && n === 1 ? icePlaces(ice, n, v.p, lv, w, h, v.clear).pop() : null;
  // the top of the heap, a little in front of its middle
  const bed = pack ? pack.y - 0.08 * (w / 2) * pack.s : null;
  const front = (mouth[0] + mouth[2] * 0.55) * h;
  const cx = v.rim[0] * w;
  const reach = (mouth[1] - 0.22) * w; // the rim it was drawn on is 0.44 glass widths from the middle
  if (FLOATS.has(id)) {
    const y = bed ?? (v.clear ? v.p[Math.round(Math.max(0.12, lv) * 40)][0] : mouth[0]) * h;
    return { left: cx - o[0] * w, top: y - o[1] * GARNISH_H * w, cut: 1 };
  }
  const stem = STEMS.has(id);
  const line = stem ? (bed ?? (v.clear ? null : front)) : null;
  const neck = NECK[id];
  if (neck && (line !== null || id !== "pineapple-leaf")) {
    const top = (line ?? front) - neck[1] * GARNISH_H * w;
    return { left: id === "pineapple-leaf" ? cx + reach - o[0] * w : cx - neck[0] * w, top, cut: line === null ? 1 : neck[1] + 0.01 };
  }
  const top = mouth[0] * h - o[1] * GARNISH_H * w;
  return { left: cx + reach - o[0] * w, top, cut: line === null ? 1 : Math.min(1, (line - top) / (GARNISH_H * w)) };
}
