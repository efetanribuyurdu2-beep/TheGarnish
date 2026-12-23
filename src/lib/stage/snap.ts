import type { Mix } from "@/lib/stage/bench";
import { FLOATS } from "@/lib/stage/bench";
import { glassUrl, loadPic } from "@/lib/stage/assets";
import { glassData, LiveGlass } from "@/lib/stage/liveGlass";

/**
 * A picture of a glass that is not one of the site's drinks (the visitor's own, the shot being planned): filled by the
 * live glass off screen, one at a time, and kept. `w` and `h` are in glass widths, as the drinks' pictures.
 */
export interface Snap {
  url: string;
  w: number;
  h: number;
}
const kept = new Map<string, Promise<Snap | null>>();
let glass: LiveGlass | null = null;
let line: Promise<unknown> = Promise.resolve();

async function take(m: Mix): Promise<Snap | null> {
  const L = (glass ??= new LiveGlass(document.createElement("canvas"), true));
  if (!L.ok || !(await L.vessel(m.glass)) || !L.m) return null;
  await L.setIce(m.ice);
  L.bands = m.bands ?? null;
  L.fizz = m.fizz ? 1 : 0;
  L.foam = m.foam ? 1 : 0;
  L.liquid(m.color, m.opaque);
  L.vol = Math.min(m.vol, L.m.p[39][3] * 0.94);
  L.touch();
  L.tick(0.02, 3);
  L.touch();
  L.tick(0.02, 3); // the ice pushes the drink up once the level is known
  const W = L.cv.width;
  const H = L.cv.height;
  const U = W / 2;
  const foot = 0.937 * H;
  const h = L.m.H + 0.42;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = Math.round(h * U);
  const c = cv.getContext("2d")!;
  const dy = foot + 0.05 * U - cv.height;
  c.drawImage(L.cv, 0, -dy);
  const g = (await glassData()).g[m.garnish];
  if (g) {
    const pic = await loadPic(glassUrl(`g-${m.garnish}`)).catch(() => null);
    const fl = FLOATS.has(m.garnish);
    const row = L.m.p[fl ? Math.round(Math.max(0.12, L.lv) * 40) : 40];
    const x = L.m.rim[0] * W + (fl ? 0 : (L.m.p[40][1] * 2 - 0.44) * U);
    if (pic) c.drawImage(pic, x - g.o[0] * W, row[0] * H - g.o[1] * 1.74 * U + (m.garnish.endsWith("twist") ? 0.1 * U : 0) - dy, W, (W * pic.naturalHeight) / pic.naturalWidth);
  }
  const blob = await new Promise<Blob | null>((ok) => cv.toBlob(ok, "image/webp", 0.9));
  return blob && { url: URL.createObjectURL(blob), w: 2, h };
}
export function snap(m: Mix): Promise<Snap | null> {
  const key = JSON.stringify(m);
  let p = kept.get(key);
  if (!p) {
    p = line.then(() => take(m)).catch(() => null);
    line = p;
    kept.set(key, p);
  }
  return p;
}
