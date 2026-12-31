import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Server-side type for the PNG cards and the PDF menu. */
export interface Font {
  family: string;
  weight?: number;
}

const cache = new Map<string, Promise<ArrayBuffer | null>>();

async function download(f: Font, chars: string) {
  const signal = AbortSignal.timeout(3500);
  const family = encodeURIComponent(f.family) + (f.weight ? `:wght@${f.weight}` : "");
  const css = await fetch(`https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(chars)}`, { signal });
  if (!css.ok) return null;
  const src = (await css.text()).match(/src:\s*url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)\s*format\('(opentype|truetype)'\)/)?.[1];
  if (!src) return null;
  const response = await fetch(src, { signal });
  if (!response.ok) return null;
  const data = await response.arrayBuffer();
  // Reject empty responses and error pages served with a 200 status.
  if (data.byteLength < 12) return null;
  const signature = new DataView(data).getUint32(0);
  return signature === 0x00010000 || signature === 0x4f54544f ? data : null;
}

function loadFont(f: Font, text: string) {
  const chars = [...new Set(text)].sort().join("");
  const key = `${f.family}:${f.weight ?? 400}:${chars}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const pending = download(f, chars).catch(() => null);
  cache.set(key, pending);
  if (cache.size > 400) cache.delete(cache.keys().next().value!);
  void pending.then((data) => {
    if (!data && cache.get(key) === pending) cache.delete(key);
  });
  return pending;
}

/** the Turkish letters some faces lack, and Aref Ruqaa's word space (art/fonts/turkish.py), before them as `<role>-tr`: `fontFamily: "display-tr, display"` */
const TURKISH: Record<string, string> = { "Aref Ruqaa": "anatolia-700", "Zen Antique": "sakura", "Zen Kaku Gothic New": "sakura-body-400", Kavoon: "tiki" };
async function turkish(role: Role, f: Font, text: string) {
  const file = TURKISH[f.family];
  if (!file || !(f.family === "Aref Ruqaa" ? / |[ğĞşŞİ]/ : /[ğĞşŞİ]/).test(text)) return null;
  const data = await readFile(join(process.cwd(), "public/fonts", `${file}.ttf`)).catch(() => null);
  return data && { name: `${role}-tr`, data, weight: 400 as const, style: "normal" as const };
}

type Role = "display" | "body" | "prose";
const brand = { family: "Cormorant Garamond", weight: 500 };

export async function cardFonts(theme: Record<Role, Font>, text: Record<Role, string>) {
  const faces = { ...theme, brand };
  const samples = { ...text, brand: "GARNISHCOCKTAILWORLDS" };
  const roles = ["display", "body", "prose", "brand"] as const;
  const fonts = await Promise.all(roles.map(async (name) => {
    const data = await loadFont(faces[name], samples[name]);
    return data ? { name, data, weight: 400 as const, style: "normal" as const } : null;
  }));
  // Each subset covers just its own text. With even one missing, let next/og
  // supply its bundled font for the whole image. An empty array disables it.
  if (fonts.every((font) => font !== null)) {
    const own = await Promise.all((["display", "body", "prose"] as const).map((r) => turkish(r, theme[r], text[r])));
    return [...fonts, ...own.filter((font) => font !== null)];
  }
  return undefined;
}

// Geist lacks Japanese glyphs. Keep the Latin readings of Sakura's two fixed
// labels when offline so next/og won't start a second network font lookup.
export function fallbackLabel(label: string) {
  return label.replace(/ 花見$/, "").replace(/^いらっしゃいませ/, "Irasshaimase");
}
