import { analyse } from "@/core/balance";
import { cocktailById } from "@/core/data/cocktails";
import { ingredientById } from "@/core/data/ingredients";
import type { Cocktail, Glass, SeasonId, WorldId } from "@/core/types";
import { BOTTLE, DRINK, PROP } from "@/lib/stage/assets";
import { DEEP } from "@/lib/stage/engine";
import type { StageItem, StageScene } from "@/lib/stage/store";

/** what each bar keeps ready on its counter: the drink in front and the two behind it */
export const TRIO: Record<WorldId, [string, string, string]> = {
  maison: ["vesper", "diamant", "white-lady"],
  anatolia: ["nar-sumak-sour", "gul-raki-highball", "kizilcik-sour"],
  cosmos: ["nebula", "supernova", "orion"],
  jazz: ["bees-knees", "aviation", "sazerac"],
  sakura: ["hanami-sour", "yozakura", "yuzu-whisky-sour"],
  alchemist: ["last-word", "elixir-of-life", "night-tincture"],
  tiki: ["mai-tai", "pina-colada", "zombie"],
  boreal: ["aurora", "midnight-sun", "taiga"],
  riviera: ["limoncello-spritz", "kir-royal", "aegean-garden"],
};
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

/** a strong colour is thrown on the bar beside the glass; a pale one is not (it would look like a halo) */
export function glow(hex: string): string | undefined {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const hi = Math.max(...c);
  return (hi - Math.min(...c)) / Math.max(1, hi) > 0.55 ? hex : undefined;
}
const colour = (c: Cocktail) => glow(analyse(c.parts, c.method).color);

/** the season's flowers, far back on the bar between two glasses */
const vase = (season: SeasonId | undefined, world: WorldId, x: number, s: number): StageItem[] =>
  season && PROP[season] ? [{ k: `vase-${season}`, t: "p", id: season, x, y: Math.min(2.6, DEEP[world]), s, b: 0.86 }] : [];

export function homeScene(world: WorldId, trio: Cocktail[], tap: (id: string) => void, season?: SeasonId, menu?: () => void): StageScene {
  return {
    at: "home",
    look: (wide) => (wide ? [0.7, 0.8, 1.08, 1] : [0.5, 0.64, 1.06, 1]),
    items: (wide) => {
      const q = wide ? 1 : 0.78;
      const far = DEEP[world];
      const at: Partial<StageItem>[] = [{}, { x: -0.98 * q, y: Math.min(1.7, far - 0.4), b: 0.8, s: 0.95 }, { x: q, y: Math.min(2.1, far), b: 0.74, s: 0.95 }];
      return [...trio.map((c, i) => ({ k: `${world}-${i}`, t: "d" as const, id: c.id, glow: colour(c), ...at[i], ...(i && !wide ? { s: Math.min(0.95, 1.8 / (DRINK[c.id]?.[4] ?? 1.4)) } : {}) })), ...vase(season, world, wide ? -0.3 : -0.26, wide ? 0.95 : 0.7)]; // a flute stays under the bar's name on a phone
    },
    tap: (i) => (i.t === "p" ? menu?.() : tap(i.id)),
  };
}

/** the same bar from the entry (WorldGate): a step further back, the glasses higher so the bar's name fits under them (`out`: the lamps are not on yet; `inside`: the home page's own place, where we end up) */
export function gateScene(world: WorldId, trio: Cocktail[], light: number, at: "out" | "lit" | "inside"): StageScene {
  const home = homeScene(world, trio, () => {});
  return { at: "gate", look: (wide, h) => (at === "inside" ? home.look(wide, h) : wide ? [0.7, 0.8, 1, light] : [0.5, at === "out" ? 0.645 : h < 700 ? 0.5 : 0.535, 1, light]), items: home.items, rise: at !== "inside" };
}

/** three glasses set side by side on the bar, the first in front: the concierge's answer, the guide's wine, beer and drink, a season's three with its flowers */
export function trayScene(world: WorldId, ids: string[], tap: (id: string) => void, season?: SeasonId): StageScene {
  return {
    at: "drink",
    look: (wide) => (wide ? [0.745, 0.82, 1, 1] : [0.5, 0.485, 0.94, 1]),
    items: (wide) => {
      const q = wide ? 0.88 : 0.86; // clear of the words on the left
      const at: Partial<StageItem>[] = [{}, { x: -0.98 * q, y: 0.9, b: 0.86, s: 0.95 }, { x: 0.98 * q, y: 1.2, b: 0.82, s: 0.95 }];
      return [...ids.filter((id) => DRINK[id]).slice(0, 3).map((id, i) => ({ k: `${world}-${i}-${id}`, t: "d" as const, id, ...at[i], ...(wide ? {} : { s: Math.min(0.95, 1.8 / (DRINK[id][4] ?? 1.4)) }) })), ...vase(season, world, 0.3, wide ? 0.95 : 0.8)];
    },
    tap: (i) => i.t === "d" && tap(i.id),
  };
}

/** three of the drinks' own vessels beside one another, held closer when they are small (the shot bar, the glasses' page) */
export function vesselScene(ids: string[], tap: (id: string) => void): StageScene {
  return {
    at: "drink",
    look: (wide) => (wide ? [0.74, 0.8, 1.04, 1] : [0.5, 0.47, 1, 1]),
    items: (wide) =>
      ids.filter((id) => DRINK[id]).slice(0, 3).map((id, i) => {
        const [w, h] = DRINK[id];
        const s = Math.min((wide ? 1.7 : 1.42) / h, (wide ? 1.2 : 0.92) / w, wide ? 1.5 : 1.24) * (i ? 0.92 : 1);
        return { k: `${i}-${id}`, t: "d" as const, id, x: [0, -1, 1][i] * (wide ? 0.98 : 0.84), y: [0, 0.75, 1][i], b: [1, 0.9, 0.86][i], s };
      }),
    tap: (i) => tap(i.id),
  };
}

/** the world's own Cocktail Book standing on its bar (art/3b/book.py), two of its signatures behind; the book opens at its contents */
export function bookScene(world: WorldId, tap: (id: string | null) => void): StageScene {
  const [, a, b] = TRIO[world];
  return {
    at: "drink",
    look: (wide) => (wide ? [0.735, 0.82, 1, 1] : [0.5, 0.485, 0.94, 1]),
    items: (wide) => [
      { k: "book", t: "p", id: `book-${world}`, s: wide ? 0.88 : 0.78 },
      { k: `${world}-1-${a}`, t: "d", id: a, x: wide ? -1.12 : -0.92, y: 1.3, s: 0.86, b: 0.8 },
      { k: `${world}-2-${b}`, t: "d", id: b, x: wide ? 1.16 : 0.94, y: 1.6, s: 0.86, b: 0.76 },
    ],
    tap: (i) => tap(i.t === "p" ? null : i.id),
  };
}

/** where up to seven bottles stand on a bar: three in front, four behind in the gaps between them */
const ROW: [x: number, y: number, b: number][] = [[0, 0.05, 1], [-0.74, 0.35, 0.96], [0.74, 0.35, 0.96], [-0.38, 1.5, 0.78], [0.38, 1.5, 0.78], [-1.1, 1.7, 0.74], [1.1, 1.7, 0.74]];
/** My Bar: the visitor's own bottles on the counter, the strong ones in front; an empty shelf shows the tools waiting for them */
export function shelfScene(world: WorldId, ids: string[], tap: (id: string) => void): StageScene {
  const own = ids.filter((id) => BOTTLE[id]).slice(0, 7);
  const tools: StageItem[] = [
    { k: "shaker", t: "p", id: `shaker-${world}`, x: 0, s: 0.92 },
    { k: "mixing", t: "p", id: "tool-mixing", x: -0.86, y: 0.8, s: 0.84, b: 0.92 },
    { k: "jig", t: "p", id: "tool-jigger", x: 0.8, y: 0.5, s: 0.64, b: 0.96 },
  ];
  return {
    at: "drink",
    look: (wide) => (wide ? [0.735, 0.83, own.length ? 1.04 : 1.06, 1] : [0.5, 0.485, own.length ? 0.98 : 1, 1]),
    items: (wide) =>
      own.length
        ? own.map((id, k) => ({ k: `b-${id}`, t: "b" as const, id, x: ROW[k][0] * (wide ? 1.04 : 0.8), y: ROW[k][1], b: ROW[k][2], s: wide ? 0.72 : 0.58, glow: glow(ingredientById(id)?.color ?? "#ffffff") }))
        : tools.map((x) => (wide ? x : { ...x, x: (x.x ?? 0) * 0.86, s: (x.s ?? 1) * 0.9 })),
    tap: (i) => i.t === "b" && tap(i.id),
  };
}

/** the Mastery Path's bar: the drink to make next in front, the leather passport open a little beside it; once every stamp is in, the passport alone */
export function pathScene(next: string | null, tap: (id: string | null) => void): StageScene {
  const w = next ? DRINK[next] : undefined;
  return {
    at: "drink",
    look: (wide) => (wide ? [0.735, 0.82, 1.02, 1] : [0.5, 0.485, 0.96, 1]),
    items: (wide) =>
      next && w
        ? [
            { k: "passport", t: "p", id: "passport", x: wide ? -0.62 : -0.44, y: 0.75, s: wide ? 0.66 : 0.58, b: 0.96 },
            { k: "next", t: "d", id: next, x: wide ? 0.5 : 0.4, y: 0, s: Math.min(1, (wide ? 1.3 : 0.98) / w[0]), glow: colour(cocktailById(next)!) },
          ]
        : [{ k: "passport", t: "p", id: "passport", s: wide ? 0.82 : 0.72 }],
    tap: (i) => tap(i.t === "d" ? i.id : null),
  };
}

/** the secret of the week: a bottle wrapped in the world's own paper or cloth, tied and sealed (art/3b/secret.py). While the seal breaks it is lifted; then bottleScene takes its place */
export function secretScene(world: WorldId, breaking: boolean, tap: () => void): StageScene {
  return {
    at: "drink",
    look: (wide) => (wide ? [0.735, 0.84, breaking ? 1.08 : 1.02, 1] : [0.5, 0.485, breaking ? 1.02 : 0.96, 1]),
    items: (wide) => [{ k: "wrap", t: "p", id: `secret-${world}`, s: wide ? 0.74 : 0.63, ...(breaking ? { lift: 14, r: -4 } : {}) }],
    tap,
  };
}

/** the drink's bottles stand back on the bar, on both sides of the glass; the chosen one comes forward */
export function bottleRow(ids: string[], world: WorldId, wide: boolean, front: string | null): StageItem[] {
  const u = [...new Set(ids)].filter((i) => BOTTLE[i]);
  const n = u.length;
  const half = Math.max(1, Math.ceil(n / 2) - 1);
  const WIDE = n < 4 ? [0.72, -0.86, 1.42] : n < 5 ? [0.72, -0.62, 1.42, -0.98] : [0.62, -0.62, 1.28, -1.02, 0.96, -0.82, 1.5, -0.3, 0.34, 1.1];
  return u.map((id, k) => {
    const side = k % 2 ? 1 : -1;
    const j = Math.floor(k / 2);
    const x = wide ? WIDE[k % 10] : side * (n < 3 ? 0.95 : 0.6 + (0.82 * j) / half) * 0.86;
    const item: StageItem = { k: `b-${id}`, t: "b", id, x, y: DEEP[world] - (j % 2 ? 0 : 0.85), s: 0.74, b: 0.82 - (j % 2) * 0.12, glow: glow(ingredientById(id)?.color ?? "#ffffff") };
    if (id === front) Object.assign(item, { x: (x < 0 ? -1 : 1) * (wide ? 0.95 : 0.72), y: -0.1, s: wide ? 0.72 : 0.64, b: 1, z: 104 });
    return item;
  });
}

export function drinkScene(c: Cocktail, parts: string[], world: WorldId, front: string | null, tap: (id: string) => void): StageScene {
  const m = DRINK[c.id];
  const H = m?.[4] ?? 1.4;
  return {
    at: "drink",
    look: (wide) => (wide ? [0.735, 0.82, clamp(1.62 / H, 1, 1.12), 1] : [0.5, 0.485, clamp(1.4 / H, 0.96, 1.1), 1]),
    items: (wide) => [
      m
        ? { k: "glass", t: "d" as const, id: c.id, s: Math.min(1, (wide ? 1.3 : 0.98) / m[0]), glow: colour(c) }
        : { k: "glass", t: "live" as const, id: "live", s: wide ? 1 : 0.86 }, // the visitor's own: poured by the live glass
      ...bottleRow(parts, world, wide, front),
    ],
    tap: (i) => i.t === "b" && tap(i.id),
  };
}

/** a small cup is held closer to the eye, or it is lost on the counter */
const NEAR: Partial<Record<Glass, number>> = { ochoko: 1.75, kuksa: 1.45, fincan: 1.3, masu: 1.42, teacup: 1.3, kylix: 1.55, ryumka: 1.3, shot: 1.3, terracotta: 1.2, iceglass: 1.2, coconut: 1.15, rocks: 1.15, mug: 1.15, julep: 1.1, wine: 0.95, flute: 0.95 };

/** the visitor's own bar: the glass being filled, what is in it behind, the bottle in hand beside it */
export function labScene(parts: string[], world: WorldId, front: string | null, glass: Glass): StageScene {
  const near = NEAR[glass] ?? 1;
  return {
    at: "lab",
    look: (wide, h) => (wide ? [0.73, 0.84, 1.06, 1] : [0.5, h < 740 ? 0.44 : 0.47, 1.02, 1]),
    items: (wide) => [{ k: "glass", t: "live", id: "live", s: (wide ? 0.95 : 0.8) * near }, ...bottleRow(parts, world, wide, front)],
  };
}

/** a page that is not there (Lost.tsx): one of this world's own glasses, empty */
export function emptyScene(glass: Glass): StageScene {
  const near = NEAR[glass] ?? 1;
  return {
    at: "drink",
    look: (wide) => (wide ? [0.735, 0.82, 1.04, 1] : [0.5, 0.485, 1, 1]),
    items: (wide) => [{ k: "glass", t: "live", id: "live", s: (wide ? 0.95 : 0.8) * near }],
  };
}

/** a bottle of the cellar in front, two drinks made with it behind */
export function bottleScene(id: string, drinks: Cocktail[], world: WorldId, tap: (id: string) => void): StageScene {
  return {
    at: "drink",
    look: (wide) => (wide ? [0.735, 0.84, 1.02, 1] : [0.5, 0.485, 0.96, 1]),
    items: (wide) => [
      { k: "bottle", t: "b", id, s: Math.min(wide ? 0.78 : 0.66, (wide ? 2.2 : 1.86) / (BOTTLE[id]?.[1] ?? 2)), glow: glow(ingredientById(id)?.color ?? "#ffffff") },
      ...drinks.map((c, i) => ({ k: `d-${i}`, t: "d" as const, id: c.id, x: (i ? -1 : 1) * (wide ? 0.95 : 0.8), y: Math.min(1.5, DEEP[world] - 0.4), s: 0.92, b: 0.76, glow: colour(c) })),
    ],
    tap: (i) => i.t === "d" && tap(i.id),
  };
}

/** What Guided Making has on the bar at a step (useMaking.ts). */
export interface Making {
  /** the bottle being poured, at the front */
  front: string | null;
  /** the glass is the live one: false = the finished drink's own picture */
  live: boolean;
  /** ready: the tools beside the drink · measure: bottle, jigger, glass · pour: bottle, glass · shake: the shut shaker alone · strain: from the hand into the glass */
  at: "ready" | "measure" | "pour" | "shake" | "strain" | "glass";
  /** what mixes this drink */
  tool: "shaker" | "mixing" | "jug" | null;
  /** the measuring jug instead of the jigger */
  jug?: boolean;
  /** where the words begin on a phone (0–1 of the screen): the bar stands above them */
  top: number;
}
/** Guided Making: the glass as far as it is filled, the bottles behind it, and at each step the tool in the hand. */
export function makingScene(id: string, parts: string[], world: WorldId, m: Making): StageScene {
  const d = DRINK[id];
  const shaker = `shaker-${world}`;
  return {
    at: "lab",
    look: (wide) => (wide ? [m.at === "measure" || m.at === "strain" ? 0.765 : 0.72, 0.84, 1.08, 1] : [0.5, Math.min(0.55, m.top - 0.05), 0.96 + 0.16 * Math.max(0, Math.min(1, (m.top - 0.46) / 0.12)), 1]),
    items: (wide) => {
      const s = wide ? 0.95 : 0.8;
      const beside = m.at === "measure" || m.at === "strain";
      const x = beside ? (wide ? 0.66 : 0.6) : m.at === "pour" ? 0.2 : 0;
      const glass: StageItem = m.live || !d ? { k: "glass", t: "live", id: "live", x, s: m.tool === "jug" && m.at !== "strain" ? s * 0.86 : s } : { k: "glass", t: "d", id, x, s: Math.min(1, (wide ? 1.3 : 0.9) / d[0], (wide ? 2 : 1.5) / d[1]) };
      const hand: StageItem[] = [];
      if (m.at === "measure") hand.push({ k: "hand", t: "live", id: "hand", x: wide ? -0.06 : -0.09, y: -0.14, s: s * (m.jug ? 0.9 : 0.74), z: 103 });
      if (m.at === "shake") hand.push({ k: "hand", t: "p", id: shaker, x: 0, s });
      if (m.at === "strain" && m.tool) hand.push({ k: "hand", ...(m.tool === "shaker" ? { t: "p", id: shaker } : { t: "live", id: "hand" }), x: wide ? -0.5 : -0.5, y: 0.1, s });
      if (m.at === "ready") {
        if (m.tool) hand.push({ k: "hand", t: "p", id: m.tool === "shaker" ? shaker : `tool-${m.tool}`, x: wide ? -0.98 : -0.82, y: 0.85, s: s * 0.92, b: 0.95 });
        hand.push({ k: "jig", t: "p", id: "tool-jigger", x: wide ? 0.98 : 0.84, y: 0.7, s: s * 0.66, b: 0.95 });
      }
      const row = bottleRow(parts, world, wide, m.front);
      const f = row.find((b) => b.id === m.front);
      if (f) f.x = beside ? (wide ? -0.86 : -0.76) : wide ? -0.72 : -0.66;
      return [...(m.at === "shake" ? [] : [glass]), ...hand, ...row];
    },
  };
}
