import data from "@/data/scene3d.json";
import type { Lang, PaletteId, WorldId } from "@/core/types";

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
/** a bottle with its label in the language the site is read in */
export const bottleUrl = (id: string, lang: Lang) => `${BASE}/b/${lang === "en" ? "en/" : ""}${id}.webp`;
export const propUrl = (id: string) => `${BASE}/p/${id}.webp`;
export const glassUrl = (file: string) => `${BASE}/l/${file}.webp`;
/** a garnish alone, in the middle of a box `w` × `h`: its picture keeps the place it has on a glass, so it is moved and sized here */
export function garnishAlone(id: string, w: number, h: number) {
  const [cx, cy, size] = (data.g as Record<string, number[]>)[id] ?? [0.5, 0.435, 0.6];
  const width = (Math.min(w, h) * 0.94) / size;
  return { width, left: w / 2 - cx * width, top: h / 2 - cy * width };
}
/** a room: a world's, or Maison's in another of its stones (the same bar, so the same depth and the same places on it) */
export type RoomId = WorldId | Exclude<PaletteId, "noir">;
export const roomOf = (w: WorldId, palette: PaletteId): RoomId => (w === "maison" && palette !== "noir" ? palette : w);
export const roomUrl = (r: RoomId, size: "p" | "d") => `${BASE}/r/${r}-${size}.webp`;
export const depthUrl = (w: WorldId, size: "p" | "d") => `${BASE}/r/${w}-${size}-z.webp`;
export const roomThumb = (r: RoomId) => `${BASE}/r/${r}-t.webp`;
export const shelfUrl = (r: RoomId) => `${BASE}/s/${r}.webp`;

export type Picture = HTMLImageElement | ImageBitmap;
/** a picture for WebGL, unpacked beside the page's own work: unpacking a room in the middle of a swipe is a frame lost */
export async function loadBitmap(url: string): Promise<Picture> {
  try {
    return await createImageBitmap(await (await fetch(url)).blob());
  } catch {
    return loadPic(url); // an older Safari
  }
}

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
