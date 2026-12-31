/**
 * The printable menu (/collection → "PDF menü indir") as a real PDF, dressed in
 * the visitor's world: the bar with the first drink on it, its name, then the
 * saved drinks one under the other, each beside its picture. Works everywhere a download does, including
 * phones and in-app browsers where window.print() does nothing.
 */
import { ImageResponse } from "next/og";
import { cardFonts, fallbackLabel } from "@/lib/cardFonts";
import { LogoMark } from "@/core/components/Logo";
import { ingredientById } from "@/core/data/ingredients";
import { worldById } from "@/core/data/worlds";
import { analyse } from "@/core/balance";
import { asJpeg, cardPhoto, drinkPicture, type CardDrink } from "@/lib/cardPhoto";
import { MAISON_PALETTE, THEMES, upper, type Theme } from "@/lib/card";
import { imagesToPdf, type JpegPage } from "@/lib/pdf";
import { svgDataUri, svgString } from "@/lib/svgString";
import type { Cocktail, Lang, PaletteId, WorldId } from "@/core/types";
import { formatAmount } from "@/lib/ui";
import type { Unit } from "@/lib/units";
import { pour } from "@/core/zero";

const W = 1240;
const H = 1754; // A4 at 150 dpi
const HEAD = 640; // the bar at the top of the first page
const SIDE = 90;
const FIRST = 6; // drinks on the first page, under it
const PER = 9; // on the following pages

export async function renderMenuPdf(o: { world: WorldId; palette: PaletteId; lang: Lang; zero: boolean; by?: string; unit?: Unit; drinks: Cocktail[] }) {
  const { world, lang } = o;
  const t: Theme = { ...THEMES[world], ...(world === "maison" ? MAISON_PALETTE[o.palette] : {}) };
  const w = worldById(world);
  const items = o.drinks.map((c0) => {
    const { c, parts } = pour(c0, o.zero);
    const name = world === "riviera" ? upper(c.name, lang) : c.name[lang];
    const line = parts
      .map((p) => {
        const i = ingredientById(p.id);
        return i ? `${i.name[lang]} ${p.ml > 0 ? formatAmount(p.ml, lang, false, i.category, o.unit) : ""}`.trim() : "";
      })
      .filter(Boolean)
      .join("  ·  ");
    return { name, line };
  });
  const pages: (typeof items)[] = [items.slice(0, FIRST)];
  for (let i = FIRST; i < items.length; i += PER) pages.push(items.slice(i, i + PER));

  const foot = `${w.name[lang]} · ${lang === "tr" ? "Menü" : "Menu"}${o.zero ? " · 0%" : ""}`;
  const bar = w.bar[lang];
  const sign = o.by ? (lang === "tr" ? `Ev sahibi: ${o.by}` : `Your host: ${o.by}`) : w.greeting[lang].split(/(?<=[.!?;])\s/)[0];
  const digits = "0123456789/ ";
  const fonts = await cardFonts(t, {
    display: bar + items.map((i) => i.name).join(""),
    body: foot + items.map((i) => i.line).join("") + digits,
    prose: sign,
  });

  const logo = svgDataUri(svgString(<LogoMark size={96} />).replace(/currentColor/g, t.ink).replace(/var\(--bg\)/g, "transparent"));
  const look = (c: Cocktail): CardDrink => {
    const a = analyse(c.parts, c.method);
    return { id: c.id, glass: c.glass, ice: c.ice, garnish: c.garnish, color: a.color, opaque: a.opaque };
  };
  const [head, ...pics] = await Promise.all([
    cardPhoto({ world, palette: o.palette, drink: look(o.drinks[0]), w: W, h: HEAD, x: 0.76, y: 0.86, tall: 0.7, shade: t.bg, side: "left" }),
    ...o.drinks.map((c) => drinkPicture(look(c), 120, 140)),
  ]);

  const rasters: JpegPage[] = [];
  let k = 0;
  for (let n = 0; n < pages.length; n++) {
    const first = n === 0;
    const page = (
      <div style={{ display: "flex", flexDirection: "column", position: "relative", width: W, height: H, background: t.bg }}>
        {first && (
          <div style={{ display: "flex", position: "relative", width: W, height: HEAD }}>
            <img src={head} width={W} height={HEAD} style={{ position: "absolute", top: 0, left: 0 }} />
            <div style={{ position: "absolute", left: 0, bottom: 0, width: W, height: 320, background: `linear-gradient(to top, ${t.bg}, ${t.bg}d0 26%, ${t.bg}50 62%, ${t.bg}00)` }} />
            <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: SIDE, top: 90, width: 720 }}>
              <div style={{ display: "flex", alignItems: "center" }}>
                <img src={logo} width={76} height={76} />
                <span style={{ fontFamily: "brand", fontSize: 38, letterSpacing: 12, color: t.ink, marginLeft: 20 }}>GARNISH</span>
              </div>
              <span style={{ fontFamily: "display-tr, display", fontSize: bar.length > 16 ? 82 : 100, lineHeight: 1.05, color: t.ink, marginTop: 110, whiteSpace: "pre-wrap" }}>{fonts ? bar.replace(/ (?=花)/, "\n") : fallbackLabel(bar)}</span>
              <span style={{ fontFamily: "prose-tr, prose", fontSize: 30, lineHeight: 1.4, color: t.muted, marginTop: 20, maxWidth: 560 }}>{fonts || o.by ? sign : fallbackLabel(sign)}</span>
            </div>
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: first ? `20px ${SIDE}px 0` : `90px ${SIDE}px 0` }}>
          {pages[n].map((it, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", height: 166, borderTop: i || !first ? `1px solid ${t.muted}44` : "none" }}>
              <img src={pics[k++]} width={120} height={140} />
              <div style={{ display: "flex", flexDirection: "column", marginLeft: 36, width: W - 2 * SIDE - 156 }}>
                <span style={{ fontFamily: "display-tr, display", fontSize: it.name.length > 26 ? 38 : 46, color: t.ink, lineHeight: 1.1 }}>{it.name}</span>
                <span style={{ fontFamily: "body-tr, body", fontSize: 24, color: t.muted, marginTop: 10, lineHeight: 1.35 }}>{it.line}</span>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", padding: `0 ${SIDE}px 56px` }}>
          <span style={{ fontFamily: "body-tr, body", fontSize: 21, color: t.muted }}>{foot}</span>
          <span style={{ marginLeft: "auto", fontFamily: "body-tr, body", fontSize: 21, color: t.muted }}>{`${n + 1} / ${pages.length}`}</span>
        </div>
      </div>
    );
    const jpeg = await asJpeg(new ImageResponse(page, { width: W, height: H, fonts }), "no-store");
    rasters.push({ width: W, height: H, jpeg: Buffer.from(await jpeg.arrayBuffer()) });
  }
  return imagesToPdf(rasters, `Garnish · ${bar}`);
}
