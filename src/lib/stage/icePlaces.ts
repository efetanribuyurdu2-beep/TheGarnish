import type { Ice } from "@/core/types";

/** where the middle of the ice stands in its picture (320 × 358 for a vessel's 640) */
export const ICE_MID = 0.5536;
export interface IcePlace {
  x: number;
  y: number;
  /** size and turn */
  s: number;
  r: number;
  /** how much it turns with the surface */
  sway: number;
}

/**
 * Where the ice stands in a vessel `w` × `h` large, filled to `lv` of its profile (0: empty): cubes from the surface down,
 * as many as fit; a sphere on the floor; a spear standing; crushed ice packed to the lip. In a cup you cannot see into it
 * stands in the mouth, crushed ice as one heap. For the live glass and the share card.
 */
export function icePlaces(kind: Ice, count: number, p: number[][], lv: number, w: number, h: number, clear = true): IcePlace[] {
  if (kind === "none" || !count) return [];
  const unit = w / 2;
  if (!clear) {
    const [y, r] = p[40];
    if (kind === "crushed") return [{ x: w / 2, y: y * h - 0.05 * unit * (r / 0.215), s: r / 0.215, r: 0, sway: 0 }];
    return icePlaces(kind, count, p, lv, w, h).map((i) => ({ ...i, y: i.y - 0.053 * w }));
  }
  const at = (t: number) => p[Math.max(0, Math.min(40, Math.round(t * 40)))];
  const bottom = p[1][0] * h;
  const half = Math.max(...p.map((r) => r[1])) * w;
  const top = lv > 0 ? at(lv)[0] * h : bottom;
  const wide = (y: number) => {
    let b = p[0];
    for (const r of p) if (r[0] * h >= y) b = r;
    return b[1] * w;
  };
  if (kind === "sphere") {
    const s = Math.min(1, (half * 0.86) / (0.33 * unit));
    const r = 0.33 * unit * s;
    return [{ x: w / 2, y: Math.min(bottom - r, Math.max(top + r * 0.62, at(0.99)[0] * h + r * 0.5)), s, r: 0.2, sway: 0.1 }];
  }
  if (kind === "crushed") {
    const s = half / (0.4 * unit); // over the wall a little: the glass cuts it
    const step = 0.27 * unit * s;
    // one: the glass is packed with it to the lip; more: a heap on what is in there (the blender's jug)
    const crown = count > 1 ? top - 0.12 * unit * s : Math.min(top - 0.1 * unit * s, at(0.94)[0] * h);
    const n = Math.max(1, Math.min(11, Math.round((bottom - crown) / step)));
    return Array.from({ length: n }, (_, i) => {
      const y = Math.min(bottom - 0.2 * unit * s, crown + 0.26 * unit * s + i * step);
      return { x: w / 2 + (i % 2 ? 6 : -4) * +!!i, y, s: s * (i ? 0.96 : 1), r: i ? (i * 2.4) % 6.28 : 0, sway: 0 };
    }).reverse(); // the crown lies over the rest
  }
  const tall = kind === "collins";
  const s = Math.min(1, (half * 1.5) / (0.44 * unit));
  const size = (tall ? 0.98 : 0.42) * unit * s;
  // as many as fit under the lip; where the mouth is much narrower than the belly (snifter, flask), under the neck
  const neck = p[40][1] * w < half * 0.8;
  const fit = Math.floor(((bottom - at(1)[0] * h) * (neck ? 0.7 : 1.08)) / (size * 0.93));
  // a wide vessel full of ice (the mixing glass, a shaker): two side by side, row over row
  if (!tall && count > 3 && half * 2 > size * 1.6) {
    const rows = Math.ceil(count / 2);
    return Array.from({ length: count }, (_, i) => {
      const row = i >> 1; // from the top
      const y = Math.min(bottom - size * (0.55 + (rows - 1 - row) * 0.84), top + size * (0.2 + row * 0.84)) + (i % 2 ? size * 0.13 : -size * 0.05);
      return { x: w / 2 + (i % 2 ? 1 : -1) * (half - size * 0.5) * (row % 2 ? 0.8 : 0.98), y, s: s * (i % 3 ? 0.96 : 1), r: [0.12, -0.3, 0.42, -0.1, -0.24, 0.3][i % 6], sway: 0.12 };
    });
  }
  const n = tall ? (bottom - top < size * 1.5 ? 1 : count) : Math.max(1, Math.min(count, fit));
  return Array.from({ length: n }, (_, i) => {
    const y = Math.max(at(1)[0] * h - size * 0.1, Math.min(bottom - size * 0.55 - (n - 1 - i) * size * 0.93, top + size * (0.32 + i * 0.93)));
    const room = wide(y + size * 0.3);
    return {
      x: w / 2 + (i % 2 ? 1 : -1) * Math.min(Math.max(0, room - size * 0.52), 22),
      y,
      s: s * (room < size * 0.45 ? room / (size * 0.5) : 1),
      r: i % 2 ? -0.16 : 0.12,
      sway: 0.12,
    };
  });
}
