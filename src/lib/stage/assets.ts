import data from "@/data/scene3d.json";
import type { WorldId } from "@/core/types";

/**
 * The rendered pictures (art/3b, modelled in Blender): every drink and every bottle on a transparent ground, the nine
 * rooms with their depth, the shelves. The folder carries a version so the files can be cached for good.
 */
const BASE = `/3b/${data.v}`;
/** [width, height, where its foot stands (x, y of the picture), glass height or bottle mouth, foot radius], in glass widths (10 cm) */
export type Cut = number[];
export const DRINK = data.d as Record<string, Cut>;
export const BOTTLE = data.b as Record<string, Cut>;
/** what a season leaves on the bar: its flowers in a small vase (art/3b/season.py) */
export const PROP = data.p as Record<string, Cut>;
export const PLATE = data.pl as unknown as Record<string, Record<"0" | "1.8", number[]>>;

/** a drink drawn again since the folder was made: its files are cached for a year, so the new picture needs a new address */
const REV: Record<string, number> = data.n;
const rev = (id: string) => (REV[id] ? `?${REV[id]}` : "");
export const drinkUrl = (id: string) => `${BASE}/d/${id}.webp${rev(id)}`;
export const drinkThumb = (id: string) => `${BASE}/t/${id}.webp${rev(id)}`;
export const bottleUrl = (id: string) => `${BASE}/b/${id}.webp`;
export const propUrl = (id: string) => `${BASE}/p/${id}.webp`;
export const glassUrl = (file: string) => `${BASE}/l/${file}.webp`;
export const roomUrl = (w: WorldId, size: "p" | "d", depth = false) => `${BASE}/r/${w}-${size}${depth ? "-z" : ""}.webp`;
export const roomThumb = (w: WorldId) => `${BASE}/r/${w}-t.webp`;
export const shelfUrl = (w: WorldId) => `${BASE}/s/${w}.webp`;

const cache = new Map<string, Promise<HTMLImageElement>>();
export function loadPic(url: string): Promise<HTMLImageElement> {
  let p = cache.get(url);
  if (!p) {
    p = new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => {
        cache.delete(url);
        no(new Error(url));
      };
      i.src = url;
    });
    cache.set(url, p);
  }
  return p;
}
