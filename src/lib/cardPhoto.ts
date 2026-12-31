/**
 * The picture under a share card: the world's room with the drink standing on its bar, made on the server from the same
 * rendered files the site shows (public/3b). A visitor's own drink is put together from the empty vessel, the ice, a
 * liquid painted as the live glass does it (glassShader.ts) and the garnish.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import glassData from "@/data/glass3d.json";
import { DRINK, drinkUrl, glassUrl, PLATE, PROP, propUrl, roomOf, roomUrl } from "@/lib/stage/assets";
import { ICE_MID, icePlaces } from "@/lib/stage/icePlaces";
import { outline } from "@/lib/stage/outline";
import type { Glass, Ice, WorldId, PaletteId } from "@/core/types";

const file = (url: string) => readFile(join(process.cwd(), "public", url.split("?")[0]!));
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
  ice: Ice;
  garnish: string;
  color: string;
  opaque: boolean;
}

const ICE_N: Record<Ice, number> = { none: 0, cube: 3, sphere: 1, collins: 2, crushed: 1 };

/** The liquid and the ice in a clear vessel, pixel by pixel: the live glass's own light (glassShader.ts), standing still. */
async function fillGlass(c: CardDrink, v: { p: number[][]; lv: number }, shell: Buffer, fill: Buffer, w: number, h: number): Promise<Buffer> {
  let ice: Buffer | null = null;
  const places = icePlaces(c.ice, ICE_N[c.ice], v.p, v.lv, w, h);
  if (places.length) {
    const pic = await file(glassUrl(`i-${c.ice}`));
    const pad = Math.ceil(w / 2);
    const lumps = await Promise.all(places.map(async (i) => {
      const [iw, ih] = [Math.round((w / 2) * i.s), Math.round((w / 2) * 1.11875 * i.s)];
      const b = await sharp(await sharp(pic).resize(iw, ih).png().toBuffer()).rotate((i.r * 180) / Math.PI, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer({ resolveWithObject: true });
      // the picture turns about the middle of the ice, sharp about the middle of the picture
      const d = (0.5 - ICE_MID) * ih;
      const cx = i.x - d * Math.sin(i.r);
      const cy = i.y + d * Math.cos(i.r);
      return { input: b.data, left: Math.round(cx - b.info.width / 2) + pad, top: Math.round(cy - b.info.height / 2) + pad };
    }));
    const big = await sharp({ create: { width: w + 2 * pad, height: h + 2 * pad, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(lumps).png().toBuffer();
    ice = await sharp(big).extract({ left: pad, top: pad, width: w, height: h }).raw().toBuffer();
  }
  const to = v.lv * 40;
  const full = outline(v.p, to);
  const whole = outline(v.p, 40);
  const n = Math.min(39, Math.floor(to));
  const [cy, half, ry] = [0, 1, 2].map((k) => v.p[n][k] + (v.p[n + 1][k] - v.p[n][k]) * (to - n));
  const width = (o: { foot: number; w: number[] }, end: number, y: number) => {
    const t = Math.max(0, Math.min(1, (o.foot - y) / (o.foot - end))) * 40;
    const i = Math.min(39, Math.floor(t));
    return o.w[i] + (o.w[i + 1] - o.w[i]) * (t - i);
  };
  const clamp = (x: number) => Math.max(0, Math.min(1, x));
  const rgb = [1, 3, 5].map((i) => parseInt(c.color.slice(i, i + 2), 16) / 255);
  const ab = rgb.map((x) => -Math.log(Math.max(0.012, Math.min(0.985, x))));
  const thin = c.opaque ? 0 : 1 - clamp((Math.max(...ab) - 0.05) / 0.27);
  const out = Buffer.alloc(w * h * 4);
  for (let py = 0; py < h; py++) {
    const y = (py + 0.5) / h;
    const all = width(whole, v.p[40][0], y);
    const wide = y < cy ? all : width(full, cy, y);
    for (let px = 0; px < w; px++) {
      const k = (py * w + px) * 4;
      const x = (px + 0.5) / w - 0.5;
      const A = shell[k + 3] / 255;
      const ia = ice && Math.abs(x) < all ? ice[k + 3] / 255 : 0;
      if (A === 0 && ia === 0 && Math.abs(x) > wide + 0.003) continue;
      const e = x / half;
      const round = Math.sqrt(Math.max(0, 1 - e * e));
      const side = clamp((wide + 0.0015 - Math.abs(x)) / 0.003);
      const below = side * clamp((y - cy - ry * round) * h + 0.5) * clamp((full.foot - y) * h + 0.5);
      const surf = Math.abs(e) < 1 ? clamp((y - cy + ry * round) * h + 0.5) * clamp((cy + ry * round - y) * h + 0.5) : 0;
      const hi = Math.max(shell[k], shell[k + 1], shell[k + 2]) / 255;
      const inside = Math.max(below, surf);
      const hl = clamp((hi - 0.42) / 0.53);
      const al = A + (A * hl * hl * (3 - 2 * hl) * 0.85 - A) * inside;
      const lum = (fill[k] * 0.33 + fill[k + 1] * 0.45 + fill[k + 2] * 0.22) / 255;
      const across = Math.max(0, 1 - (x / Math.max(wide, 0.01)) ** 2);
      const th = (2 * Math.sqrt(across) * Math.max(wide, 0.01)) / 0.2;
      const deep = 1.06 - 0.2 * clamp((y - cy) / Math.max(0.001, v.p[0][0] - cy));
      const body = below * (0.97 - 0.41 * thin);
      const face = surf * (c.opaque ? 1 : 0.66 - 0.32 * thin);
      const alpha = Math.max(Math.max(below * (1 - 0.4 * thin), surf * (c.opaque ? 1 : 1 - 0.55 * thin)) * 0.985, A, ia);
      for (let q = 0; q < 3; q++) {
        const tr = Math.exp(-ab[q] * (0.35 + 0.65 * th) * (c.opaque ? 0.82 : 1));
        const lit = Math.pow(lum, 0.9) * 1.16;
        let g = c.opaque ? rgb[q] * (0.34 + 0.72 * Math.sqrt(0.2 + 0.8 * across)) + lum ** 6 * 0.25 : lit * tr + lum ** 5 * 0.35 * (0.3 + 0.7 * Math.max(...rgb));
        g *= deep;
        const ic = ice ? ice[k + q] / 255 : 0;
        const plain = g;
        if (ia) g += (g * (0.5 + ic * 0.6) - g) * ia * (c.opaque ? 0.15 : 0.58) + (ic * tr * 1.05 + g * 0.2 - g) * ia * (c.opaque ? 0 : 0.42);
        if (g > 0.78) g = 0.78 + 0.2 * (1 - Math.exp((0.78 - g) / 0.2));
        g += (plain * 0.92 + (ic * 0.42 + 0.6 - plain * 0.92) * ia * 0.62 - g) * thin;
        let col = ic * ia * (1 - inside);
        col += (g * (1 - 0.1 * thin) - col) * body;
        let top = c.opaque ? rgb[q] * 0.98 + 0.05 : rgb[q] * 0.8 + 0.07;
        top *= 1 - ia * 0.6 * (0.45 - ic * 0.7 - thin * (0.25 - ic * 0.4));
        col += (top - col) * face;
        col = col * (1 - al) + (shell[k + q] / 255) * al;
        out[k + q] = Math.round(255 * clamp((col * 1.08) / Math.max(alpha, 0.001)));
      }
      out[k + 3] = Math.round(255 * alpha);
    }
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}

/** the visitor's own: vessel, liquid, ice, garnish */
async function ownCut(c: CardDrink): Promise<Cut> {
  const G = glassData as unknown as { v: Record<string, { clear: boolean; rim: number[]; p: number[][]; lv: number; f: number }>; g: Record<string, { o: number[] }>; foot: number[] };
  const v = G.v[c.glass];
  const shell = await sharp(await file(glassUrl(`${c.glass}-shell`))).png().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = shell.info;
  const over: OverlayOptions[] = [{ input: shell.data }];
  if (v.clear) {
    const fill = await sharp(await file(glassUrl(`${c.glass}-fill`))).resize(w, h).ensureAlpha().raw().toBuffer();
    over[0] = { input: await fillGlass(c, v, await sharp(shell.data).ensureAlpha().raw().toBuffer(), fill, w, h) };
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
  // only the glass, not the empty air of its picture: it stands on the card as large as the site's own drinks
  const cut = await sharp(img).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 8 }).png().toBuffer({ resolveWithObject: true });
  const { width: cw, height: ch, trimOffsetLeft: x0 = 0, trimOffsetTop: y0 = 0 } = cut.info;
  return { img: cut.data, m: [(2 * cw) / w, (2 * ch) / w, (G.foot[0] * w + x0) / cw, (G.foot[1] * h + y0) / ch, 0, v.f] };
}

export interface Shot {
  world: WorldId;
  /** Maison's stone */
  palette?: PaletteId;
  /** the drink standing on the bar, or none: the room alone */
  drink?: CardDrink;
  w: number;
  h: number;
  /** a season's flowers standing behind it (stage/assets PROP) */
  prop?: string;
  /** where its foot stands and how tall it may be, in shares of the card */
  x: number;
  y: number;
  tall: number;
  /** the shade the words lie on */
  shade: string;
  side: "left" | "bottom" | "all";
}

/** a picture that may reach over the card's edge, cut at it (sharp refuses an overlay larger than what is under it) */
async function inside(img: Buffer, i: { width: number; height: number }, left: number, top: number, w: number, h: number): Promise<OverlayOptions> {
  const x = Math.max(0, -left);
  const y = Math.max(0, -top);
  const box = { left: x, top: y, width: Math.max(1, Math.min(i.width - x, w - Math.max(0, left))), height: Math.max(1, Math.min(i.height - y, h - Math.max(0, top))) };
  return { input: await sharp(img).extract(box).png().toBuffer(), left: Math.max(0, left), top: Math.max(0, top) };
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

async function make({ world, palette = "noir", drink, prop, w, h, x, y, tall, shade, side }: Shot): Promise<string> {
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
    if (prop && PROP[prop]) {
      const m = PROP[prop];
      const k = unit * 0.7;
      const v = await sharp(await file(propUrl(prop))).resize(Math.round(m[0] * k)).modulate({ brightness: 0.8 }).png().toBuffer({ resolveWithObject: true });
      const vx = Math.round(fx + (w > h ? 0.92 : 1.0) * k);
      const vy = Math.round(fy - 0.34 * k);
      over.unshift({ input: svg(w, h, `<defs><filter id="v" x="-100%" y="-300%" width="300%" height="700%"><feGaussianBlur stdDeviation="${k * 0.05}"/></filter></defs><ellipse cx="${vx}" cy="${vy}" rx="${m[5] * k * 1.3}" ry="${m[5] * k * 0.36}" fill="#000" fill-opacity="${0.6 * dark}" filter="url(#v)"/>`) }, await inside(v.data, v.info, Math.round(vx - m[2] * v.info.width), Math.round(vy - m[3] * v.info.height), w, h));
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
  const room = await sharp(await file(roomUrl(roomOf(world, palette), size))).resize(RW, RH).extract({ left, top, width: w, height: h }).png().toBuffer();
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

