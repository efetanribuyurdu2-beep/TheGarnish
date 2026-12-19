/**
 * Cosmos's hidden constellations, found with the flashlight (Flashlight.tsx): each one is a glass drawn in stars,
 * and the drink it opens is a Cosmos signature served in that glass. Pure: tested in Node.
 *
 * `pts` sit in the constellation's own box (0..1, y down; a straw may reach out of it); `at` is the box's centre as a
 * share of the screen, `size` its side as a share of the screen's shorter side.
 */
import type { L } from "../../core/types";

export type Constellation = {
  id: string;
  drink: string;
  name: L;
  at: [number, number];
  size: number;
  pts: [number, number][];
  lines: [number, number][];
};

export const CONSTELLATIONS: Constellation[] = [
  {
    id: "kupa",
    drink: "orion",
    name: { tr: "Kupa Takımyıldızı", en: "The Coupe" },
    at: [0.3, 0.22],
    size: 0.36,
    pts: [[0.05, 0.18], [0.95, 0.18], [0.64, 0.47], [0.5, 0.52], [0.36, 0.47], [0.5, 0.88], [0.27, 0.95], [0.73, 0.95]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [3, 5], [5, 6], [5, 7]],
  },
  {
    id: "flut",
    drink: "andromeda",
    name: { tr: "Flüt Takımyıldızı", en: "The Flute" },
    at: [0.72, 0.45],
    size: 0.32,
    pts: [[0.36, 0.04], [0.64, 0.04], [0.61, 0.44], [0.5, 0.58], [0.39, 0.44], [0.5, 0.9], [0.34, 0.97], [0.66, 0.97]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [3, 5], [5, 6], [5, 7]],
  },
  {
    id: "uzun",
    drink: "supernova",
    name: { tr: "Uzun Kadeh Takımyıldızı", en: "The Highball" },
    at: [0.33, 0.7],
    size: 0.28,
    pts: [[0.24, 0.08], [0.76, 0.08], [0.72, 0.95], [0.28, 0.95], [0.7, -0.14], [0.54, 0.46]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5]],
  },
];

/** A constellation's box in screen pixels: [left, top, side]. */
export function boxOf(c: Constellation, vw: number, vh: number): [number, number, number] {
  const side = c.size * Math.min(vw, vh);
  return [c.at[0] * vw - side / 2, c.at[1] * vh - side / 2, side];
}

/** Its stars in screen pixels. */
export function starsOf(c: Constellation, vw: number, vh: number): [number, number][] {
  const [x, y, s] = boxOf(c, vw, vh);
  return c.pts.map(([px, py]) => [x + px * s, y + py * s]);
}

/** Is the beam on it? The beam's centre within 60 % of the box's side from its centre. */
export function lit(c: Constellation, beam: [number, number], vw: number, vh: number): boolean {
  const [x, y, s] = boxOf(c, vw, vh);
  return Math.hypot(beam[0] - (x + s / 2), beam[1] - (y + s / 2)) < s * 0.6;
}

/** How long the beam must rest on a constellation before it is found (s). */
export const DWELL = 0.7;
