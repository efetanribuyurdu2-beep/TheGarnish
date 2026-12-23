/**
 * The picture under a share card: the world's room with the drink standing on its bar, made on the server from the same
 * rendered files the site shows (public/3b). A visitor's own drink is put together from the empty vessel, its fill in the
 * drink's colour and the garnish.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import glassData from "@/data/glass3d.json";
import { DRINK, drinkUrl, glassUrl, PLATE, roomUrl } from "@/lib/stage/assets";
import type { Glass, WorldId } from "@/core/types";

const file = (url: string) => readFile(join(process.cwd(), "public", url));
const uri = (b: Buffer, type: string) => `data:${type};base64,${b.toString("base64")}`;
const svg = (w: number, h: number, body: string) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`);

interface Cut {
  img: Buffer;
  /** width and height in glass widths, the foot in the picture (0–1), the foot's radius */
  m: number[];
}
export interface CardDrink {
  id: string;
  glass: Glass;
  garnish: string;
  color: string;
  opaque: boolean;
}

/** the visitor's own: vessel, liquid, garnish */
async function ownCut(c: CardDrink): Promise<Cut> {
  const G = glassData as unknown as { v: Record<string, { clear: boolean; rim: number[]; p: number[][]; lv: number; f: number }>; g: Record<string, { o: number[] }>; foot: number[] };
  const v = G.v[c.glass];
  const shell = await sharp(await file(glassUrl(`${c.glass}-shell`))).png().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = shell.info;
  const over: OverlayOptions[] = [{ input: shell.data }];
  if (v.clear) {
    const fill = await sharp(await file(glassUrl(`${c.glass}-fill`))).resize(w, h).png().toBuffer();
    const tint = await sharp(fill)
      .composite([{ input: svg(w, h, `<rect width="100%" height="100%" fill="${c.color}"/>`), blend: "multiply" }, { input: fill, blend: "dest-in" }])
      .png()
      .toBuffer();
    over.push({ input: tint });
  }
  const g = G.g[c.garnish];
  if (g) {
    const pic = await sharp(await file(glassUrl(`g-${c.garnish}`))).resize(w).png().toBuffer({ resolveWithObject: true });
    const rimmed = !v.clear || !/petal|blossom|beans|anise|cherry|berry|nutmeg|sumac|pistachio|pomegranate/.test(c.garnish);
    const row = v.p[rimmed ? 40 : Math.round(v.lv * 40)];
    const left = Math.round(v.rim[0] * w + (rimmed ? (v.p[40][1] * 2 - 0.44) * (w / 2) : 0) - g.o[0] * w);
    const top = Math.round(row[0] * h - g.o[1] * pic.info.height);
    const x = Math.max(0, -left);
    const y = Math.max(0, -top);
    const cw = Math.min(pic.info.width - x, w - Math.max(0, left));
    const ch = Math.min(pic.info.height - y, h - Math.max(0, top));
    if (cw > 0 && ch > 0) over.push({ input: await sharp(pic.data).extract({ left: x, top: y, width: cw, height: ch }).toBuffer(), left: Math.max(0, left), top: Math.max(0, top) });
  }
  const img = await sharp({ create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(over).png().toBuffer();
  return { img, m: [2, (2 * h) / w, G.foot[0], G.foot[1], 0, v.f] };
}

export interface Shot {
  world: WorldId;
  /** the drink standing on the bar, or none: the room alone */
  drink?: CardDrink;
  w: number;
  h: number;
  /** where its foot stands and how tall it may be, in shares of the card */
  x: number;
  y: number;
  tall: number;
  /** the shade the words lie on */
  shade: string;
  side: "left" | "bottom" | "all";
}

const cache = new Map<string, Promise<string>>();
export function cardPhoto(s: Shot): Promise<string> {
  const key = JSON.stringify(s);
  let p = cache.get(key);
  if (!p) {
    p = make(s);
    cache.set(key, p);
    p.catch(() => cache.delete(key));
    if (cache.size > 24) cache.delete(cache.keys().next().value!);
  }
  return p;
}

async function make({ world, drink, w, h, x, y, tall, shade, side }: Shot): Promise<string> {
  const size = w > h ? "d" : "p";
  const [pw, ph] = size === "d" ? [1600, 1000] : [760, 1640];
  const [ax, ay, ppu] = PLATE[`${world}-${size}`]["0"];
  const cut = drink ? (DRINK[drink.id] ? { img: await sharp(await file(drinkUrl(drink.id))).png().toBuffer(), m: DRINK[drink.id] } : await ownCut(drink)) : null;
  // the room as large as the glass needs it, and no smaller than the card
  const cover = Math.max(w / pw, h / ph);
  const unit = cut ? Math.min((tall * h) / (cut.m[1] * cut.m[3]), ((w > h ? 0.36 : 0.62) * w) / cut.m[0], 330) : ppu * pw * cover;
  const z = Math.min(cover * 1.5, Math.max(cover * 1.02, unit / (ppu * pw)));
  const RW = Math.ceil(pw * z);
  const RH = Math.ceil(ph * z);
  const left = Math.round(Math.min(RW - w, Math.max(0, ax * RW - x * w)));
  const top = Math.round(Math.min(RH - h, Math.max(0, ay * RH - y * h)));
  const over: OverlayOptions[] = [];
  if (cut) {
    const cw = Math.round(cut.m[0] * unit);
    const pic = await sharp(cut.img).resize(cw).png().toBuffer({ resolveWithObject: true });
    const ch = pic.info.height;
    const fx = Math.round(x * w);
    const fy = Math.round(y * h);
    const f = cut.m[5] * unit;
    const blur = (rx: number, ry: number, o: number, b: number, dx = 0) =>
      `<ellipse cx="${fx + dx}" cy="${fy}" rx="${rx}" ry="${ry}" fill="#000" fill-opacity="${o}" filter="url(#b${b})"/>`;
    const dark = world === "sakura" || world === "riviera" ? 0.62 : 1;
    over.push({
      input: svg(w, h, `<defs><filter id="b5" x="-100%" y="-300%" width="300%" height="700%"><feGaussianBlur stdDeviation="${unit * 0.025}"/></filter><filter id="b20" x="-100%" y="-300%" width="300%" height="700%"><feGaussianBlur stdDeviation="${unit * 0.09}"/></filter></defs>${blur(f * 1.9, f * 0.5, 0.42 * dark, 20, -f * 0.35)}${blur(f * 1.06, f * 0.28, 0.72 * dark, 5)}`),
    });
    // what the bar gives back of it
    const rh = Math.min(h - fy, Math.round(ch * cut.m[3] * 0.5));
    if (rh > 4) {
      const foot = Math.round(ch * cut.m[3]);
      const flip = await sharp(pic.data).extract({ left: 0, top: foot - rh, width: cw, height: rh }).flip().png().toBuffer();
      const o = world === "maison" || world === "cosmos" ? 0.34 : world === "jazz" ? 0.2 : 0.09;
      const mask = svg(cw, rh, `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="${o}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/>`);
      over.push({ input: await sharp(flip).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer(), left: Math.round(fx - cut.m[2] * cw), top: fy });
    }
    over.push({ input: pic.data, left: Math.round(fx - cut.m[2] * cw), top: Math.round(fy - cut.m[3] * ch) });
  }
  const g = (id: string, dir: string, stops: [number, number][]) => `<linearGradient id="${id}" ${dir}>${stops.map(([o, a]) => `<stop offset="${o}" stop-color="${shade}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
  const fall =
    side === "left"
      ? g("f", 'x2="1" y2="0"', [[0, 0.95], [0.42, 0.82], [0.68, 0.12], [1, 0]])
      : side === "bottom"
        ? g("f", 'x2="0" y2="1"', [[0, 0.1], [0.4, 0], [0.58, 0.78], [0.72, 0.95], [1, 0.98]])
        : g("f", 'x2="0" y2="1"', [[0, 0.7], [1, 0.86]]);
  over.push({ input: svg(w, h, `<defs>${fall}</defs><rect width="100%" height="100%" fill="url(#f)"/>`) });
  // sharp puts every overlay after resize and extract, whatever the order of the calls
  const room = await sharp(await file(roomUrl(world, size))).resize(RW, RH).extract({ left, top, width: w, height: h }).png().toBuffer();
  return uri(await sharp(room).composite(over).jpeg({ quality: 88 }).toBuffer(), "image/jpeg");
}

/** a drink's own picture, for a line of the printed menu (h pixels high at most) */
export async function drinkPicture(d: CardDrink, w: number, h: number): Promise<string> {
  const img = DRINK[d.id] ? await file(drinkUrl(d.id)) : (await ownCut(d)).img;
  return uri(await sharp(img).resize({ width: w, height: h, fit: "contain", position: "bottom", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer(), "image/png");
}

/** the card as it leaves the server: a photograph travels as JPEG (a tenth of the PNG; chat apps drop large previews) */
export async function asJpeg(res: Response, cacheControl: string): Promise<Response> {
  const out = await sharp(Buffer.from(await res.arrayBuffer())).jpeg({ quality: 88, chromaSubsampling: "4:4:4" }).toBuffer();
  return new Response(new Uint8Array(out), { headers: { "content-type": "image/jpeg", "cache-control": cacheControl } });
}

