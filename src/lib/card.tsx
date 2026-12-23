/**
 * Share card: the cocktail as an image, dressed in the world it was poured in.
 * One renderer for the social preview (1200×630), the downloadable card and the
 * tall story format (1080×1350). Runs on the server through next/og (satori);
 * the picture is the world's room with the drink on its bar (cardPhoto.ts).
 */
import { ImageResponse } from "next/og";
import { cardFonts, fallbackLabel, type Font } from "@/lib/cardFonts";
import { asJpeg, cardPhoto } from "@/lib/cardPhoto";
import { LogoMark } from "@/core/components/Logo";
import { GARNISHES } from "@/core/data/cocktails";
import { ingredientById } from "@/core/data/ingredients";
import { worldById } from "@/core/data/worlds";
import { analyse } from "@/core/balance";
import type { Shared } from "@/lib/share";
import { KITS } from "@/core/themeKit";
import type { L, Lang, PaletteId, WorldId } from "@/core/types";
import { formatAmount, GLASS_LABEL, tr } from "@/lib/ui";
import { svgDataUri, svgString } from "@/lib/svgString";
import { pour } from "@/core/zero";

export type CardFormat = "wide" | "tall";
export const CARD_SIZE: Record<CardFormat, [number, number]> = { wide: [1200, 630], tall: [1080, 1350] };

export interface Theme {
  bg: string;
  ink: string;
  muted: string;
  accent: string;
  display: Font;
  body: Font;
  prose: Font;
  wall: number; // opacity of the world's wall pattern
}

export const THEMES: Record<WorldId, Theme> = {
  maison: { bg: "#0a0502", ink: "#f6ecdc", muted: "#d9c9b2", accent: "#e9b27a", display: { family: "Bodoni Moda", weight: 500 }, body: { family: "Figtree", weight: 400 }, prose: { family: "Figtree", weight: 400 }, wall: 0.22 },
  anatolia: { bg: "#1c0e0a", ink: "#fbf0df", muted: "#e8d2bb", accent: "#f3dfb8", display: { family: "Aref Ruqaa", weight: 700 }, body: { family: "Jost", weight: 400 }, prose: { family: "Aref Ruqaa", weight: 400 }, wall: 0.2 },
  cosmos: { bg: "#03040c", ink: "#eaeeff", muted: "#b6c0e6", accent: "#dfe5ff", display: { family: "Syncopate", weight: 700 }, body: { family: "Exo 2", weight: 400 }, prose: { family: "Exo 2", weight: 300 }, wall: 0.5 },
  jazz: { bg: "#1a0503", ink: "#fbe7cf", muted: "#e6bfa2", accent: "#f0b488", display: { family: "Limelight" }, body: { family: "Josefin Sans", weight: 400 }, prose: { family: "Poiret One" }, wall: 0.3 },
  sakura: { bg: "#f6e2d8", ink: "#22141a", muted: "#4c353d", accent: "#b3192b", display: { family: "Zen Antique" }, body: { family: "Zen Kaku Gothic New", weight: 400 }, prose: { family: "Zen Antique" }, wall: 0.18 },
  alchemist: { bg: "#0a0804", ink: "#f3e9cd", muted: "#d3c6a0", accent: "#c9d774", display: { family: "Grenze Gotisch", weight: 500 }, body: { family: "Alegreya", weight: 400 }, prose: { family: "Alegreya", weight: 400 }, wall: 0.25 },
  tiki: { bg: "#180814", ink: "#fff0dc", muted: "#f6cfb2", accent: "#ffb067", display: { family: "Kavoon" }, body: { family: "Karla", weight: 400 }, prose: { family: "Karla", weight: 300 }, wall: 0.28 },
  boreal: { bg: "#04121c", ink: "#eef8f6", muted: "#c2dbdc", accent: "#ffc074", display: { family: "Ruslan Display" }, body: { family: "Jost", weight: 400 }, prose: { family: "Forum" }, wall: 0.25 },
  riviera: { bg: "#261812", ink: "#fff3e0", muted: "#f1dcc2", accent: "#f6dc62", display: { family: "Aboreto" }, body: { family: "Lora", weight: 400 }, prose: { family: "Lora", weight: 400 }, wall: 0.3 },
};
export const MAISON_PALETTE: Record<PaletteId, Partial<Theme>> = {
  noir: {},
  midnight: { bg: "#040817", ink: "#eef0fa", muted: "#c4cbe2", accent: "#e6c58c" },
  bordeaux: { bg: "#170308", ink: "#fbeadf", muted: "#e6c3b6", accent: "#f0b98d" },
};

export const upper = (l: L, lang: Lang) => (l.tr === l.en ? l[lang].toUpperCase() : l[lang].toLocaleUpperCase(lang));
const repeat = (id: string, w: number, h: number, body: string) =>
  `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${body}</pattern>`;

/** The frame: world wall, band strips, gilt rule and the kit's four corners, in one SVG. */
export function frameSvg(world: WorldId, t: Theme, W: number, H: number) {
  const k = KITS[world];
  const inset = 26;
  const corner = (x: number, y: number, rot: number) =>
    `<g transform="translate(${x} ${y}) scale(1.5) rotate(${rot} 20 20)">${k.corner.body}</g>`;
  const bh = k.band.h;
  const bandScale = Math.min(1, 22 / bh);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
${repeat("wall", k.wall.w, k.wall.h, k.wall.body)}
${repeat("band", k.band.w, k.band.h, k.band.body)}
<radialGradient id="spot" cx="${W > H ? 0.27 : 0.5}" cy="${W > H ? 0.5 : 0.3}" r="${W > H ? 0.55 : 0.6}">
<stop offset="0" stop-color="${t.accent}" stop-opacity=".22"/><stop offset=".6" stop-color="${t.bg}" stop-opacity=".2"/><stop offset="1" stop-color="${t.bg}" stop-opacity=".9"/>
</radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="${t.bg}"/>
<rect width="${W}" height="${H}" fill="url(#wall)" opacity="${t.wall}"/>
<rect width="${W}" height="${H}" fill="url(#spot)"/>
<g transform="scale(1 ${bandScale})"><rect width="${W}" height="${bh}" fill="url(#band)"/></g>
<g transform="translate(0 ${H - bh * bandScale}) scale(1 ${bandScale})"><rect width="${W}" height="${bh}" fill="url(#band)"/></g>
<rect x="${inset + 8}" y="${inset + 8 + bh * bandScale}" width="${W - 2 * inset - 16}" height="${H - 2 * inset - 16 - 2 * bh * bandScale}" fill="none" stroke="${t.accent}" stroke-opacity=".55" stroke-width="1.5"/>
<rect x="${inset + 15}" y="${inset + 15 + bh * bandScale}" width="${W - 2 * inset - 30}" height="${H - 2 * inset - 30 - 2 * bh * bandScale}" fill="none" stroke="${t.accent}" stroke-opacity=".25" stroke-width="1"/>
${corner(inset, inset + bh * bandScale, 0)}${corner(W - inset - 60, inset + bh * bandScale, 90)}${corner(W - inset - 60, H - inset - 60 - bh * bandScale, 180)}${corner(inset, H - inset - 60 - bh * bandScale, 270)}
</svg>`;
}

export async function renderCard(s: Shared, format: CardFormat) {
  const { world, lang } = s;
  const t: Theme = { ...THEMES[world], ...(world === "maison" ? MAISON_PALETTE[s.palette] : {}) };
  const w = worldById(world);
  const { c, parts, swapped } = pour(s.cocktail, s.zero);
  const a = analyse(c.parts, c.method);
  const [W, H] = CARD_SIZE[format];
  const wide = format === "wide";
  const pick = (l: L) => l[lang];

  // Aboreto draws only capitals: uppercase it ourselves so Turkish i becomes İ
  const name = world === "riviera" ? upper(c.name, lang) : pick(c.name);
  const maxRows = wide ? 6 : 7;
  const rows = parts.map((p) => {
    const ing = ingredientById(p.id)!;
    return { name: pick(ing.name), amount: formatAmount(p.ml, lang, p.top, ing.category) };
  });
  const shown = rows.slice(0, rows.length > maxRows ? maxRows - 1 : maxRows);
  const more = rows.length - shown.length;
  const garnish = pick(GARNISHES[c.garnish] ?? GARNISHES.none);
  const facts = [pick(GLASS_LABEL[c.glass]), `${(a.abv * 100).toFixed(1)}%`, garnish].join("  ·  ");
  const byLine = s.by ? (lang === "tr" ? `İmza: ${s.by}` : `Signed by ${s.by}`) : pick(w.bar);
  const zeroTag = swapped || s.zero ? `0% · ${tr(lang, "zeroVersion")}` : "";

  // name size by length, so long names still sit on two lines
  const base = wide ? 78 : 96;
  const nameSize = Math.round(base * (name.length > 22 ? 0.62 : name.length > 15 ? 0.76 : name.length > 10 ? 0.88 : 1) * (world === "cosmos" || world === "riviera" ? 0.78 : 1));

  const photo = await cardPhoto({
    world,
    drink: { id: c.id, glass: c.glass, garnish: c.garnish, color: a.color, opaque: a.opaque },
    w: W,
    h: H,
    ...(wide ? { x: 0.775, y: 0.88, tall: 0.74, side: "left" as const } : { x: 0.5, y: 0.49, tall: 0.38, side: "bottom" as const }),
    shade: t.bg,
  });
  const logo = svgDataUri(svgString(<LogoMark size={64} />).replace(/currentColor/g, t.accent).replace(/var\(--bg\)/g, t.bg));

  const fonts = await cardFonts(t, {
    display: name,
    body: rows.map((r) => r.name + r.amount).join("") + facts + byLine + zeroTag + "+0123456789" + (lang === "tr" ? "malzeme daha" : "more"),
    prose: name,
  });

  const pad = wide ? 64 : 72;
  const width = wide ? 560 : W - 2 * pad;
  const recipe = (
    <div style={{ display: "flex", flexDirection: "column", width, marginTop: wide ? 24 : 30 }}>
      {shown.map((r, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", fontFamily: "body", fontSize: wide ? 25 : 34, color: t.ink, padding: wide ? "7px 0" : "11px 0", borderTop: `1px solid ${t.muted}55` }}>
          <span style={{ maxWidth: width - 170 }}>{r.name}</span>
          <span style={{ color: t.accent }}>{r.amount}</span>
        </div>
      ))}
      {more > 0 && <div style={{ display: "flex", fontFamily: "body", fontSize: wide ? 21 : 28, color: t.muted }}>{`+${more} ${lang === "tr" ? "malzeme daha" : "more"}`}</div>}
    </div>
  );

  return finish(new ImageResponse(
    (
      <div style={{ display: "flex", position: "relative", width: W, height: H, background: t.bg }}>
        <img src={photo} width={W} height={H} style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", width: W, height: H, padding: `${wide ? 52 : 60}px ${pad}px ${wide ? 50 : 60}px` }}>
          <div style={{ display: "flex", position: "absolute", top: wide ? 46 : 54, left: pad, alignItems: "center" }}>
            <img src={logo} width={wide ? 46 : 62} height={wide ? 46 : 62} />
            <span style={{ fontFamily: "brand", fontSize: wide ? 27 : 38, letterSpacing: 7, color: t.ink, marginLeft: 14 }}>GARNISH</span>
          </div>
          <span style={{ fontFamily: "body", fontSize: wide ? 23 : 30, color: t.muted, maxWidth: width }}>{fonts || s.by ? byLine : fallbackLabel(byLine)}</span>
          <span style={{ fontFamily: "display", fontSize: nameSize, lineHeight: 1.04, color: t.ink, marginTop: 8, maxWidth: wide ? 640 : width }}>{name}</span>
          {zeroTag && <span style={{ fontFamily: "body", fontSize: wide ? 23 : 30, color: t.accent, marginTop: 8 }}>{zeroTag}</span>}
          {recipe}
          <span style={{ fontFamily: "body", fontSize: wide ? 20 : 27, color: t.muted, marginTop: wide ? 12 : 18, maxWidth: width }}>{facts}</span>
        </div>
      </div>
    ),
    { width: W, height: H, fonts },
  ), !!fonts);
}

/** a photograph travels as JPEG; a card drawn without its fonts is not kept */
export const finish = (img: Response, kept: boolean) => asJpeg(img, kept ? "public, max-age=86400, s-maxage=31536000, immutable" : "no-store");
