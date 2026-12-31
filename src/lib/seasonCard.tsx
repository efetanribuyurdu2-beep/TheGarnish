/**
 * A season's card: a glass sent to a friend, on the bar of the sender's world with the season's flowers behind it. The
 * drink's season gives the words and the lights (seasons.ts `card`): New Year's garland, fireworks and the year; Dry
 * January's clear drops; Valentine's petals. Served by /api/card?c=<code>&ny=<name>.
 */
import { ImageResponse } from "next/og";
import { cardFonts, fallbackLabel } from "@/lib/cardFonts";
import { LogoMark } from "@/core/components/Logo";
import { worldById } from "@/core/data/worlds";
import { analyse } from "@/core/balance";
import { CARD_SIZE, finish, MAISON_PALETTE, THEMES, upper, type CardFormat, type Theme } from "@/lib/card";
import { cleanName, newYearMoment } from "@/lib/newyear";
import { cardSeason } from "@/lib/seasons";
import type { SeasonId } from "@/core/types";
import type { Shared } from "@/lib/share";
import { cardPhoto } from "@/lib/cardPhoto";
import { svgDataUri, svgString } from "@/lib/svgString";
import { cos, sin } from "@/lib/trig";
import { pour } from "@/core/zero";

function garland(W: number, accent: string, ink: string, second: string, look: SeasonId) {
  const swags = 4;
  const sw = W / swags;
  let path = "";
  let bulbs = "";
  for (let s = 0; s < swags; s++) {
    const x0 = s * sw;
    path += `M${x0} 10 Q${x0 + sw / 2} 92 ${x0 + sw} 10 `;
    for (let k = 1; k < 8; k++) {
      const u = k / 8;
      const x = x0 + u * sw;
      const y = 10 + 2 * u * (1 - u) * 82;
      if (look !== "yilbasi") {
        // clear drops, or rose petals, on the same thread
        const [c, r] = look === "ocak" ? ["#eaf4f6", 0] : [k % 2 ? "#b3122c" : "#8c0a20", (k * 47) % 60 - 30];
        bulbs += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}c-7 9 -8 13 -8 16a8 8 0 0 0 16 0c0-3-1-7-8-16z" fill="${c}" fill-opacity="${look === "ocak" ? 0.42 : 0.92}" transform="rotate(${r} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
        if (look === "ocak") bulbs += `<circle cx="${(x - 2.5).toFixed(1)}" cy="${(y + 13).toFixed(1)}" r="2" fill="#fff" fill-opacity="0.9"/>`;
        continue;
      }
      const c = k % 3 === 0 ? "#fff4d8" : k % 3 === 1 ? accent : second;
      bulbs += `<circle cx="${x.toFixed(1)}" cy="${(y + 9).toFixed(1)}" r="16" fill="${c}" opacity="0.18"/><ellipse cx="${x.toFixed(1)}" cy="${(y + 9).toFixed(1)}" rx="5.5" ry="7.5" fill="${c}"/><rect x="${(x - 3).toFixed(1)}" y="${(y - 1).toFixed(1)}" width="6" height="4" fill="${ink}" opacity="0.6"/>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="120" viewBox="0 0 ${W} 120"><path d="${path}" fill="none" stroke="${ink}" stroke-opacity="0.45" stroke-width="2"/>${bulbs}</svg>`;
}

function burst(r: number, c: string, c2: string) {
  let rays = "";
  const n = 22;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r0 = r * 0.22;
    const r1 = r * (i % 2 ? 0.78 : 1);
    rays += `<line x1="${(r + cos(a) * r0).toFixed(1)}" y1="${(r + sin(a) * r0).toFixed(1)}" x2="${(r + cos(a) * r1).toFixed(1)}" y2="${(r + sin(a) * r1).toFixed(1)}" stroke="${i % 3 ? c : c2}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${(r + cos(a) * r1).toFixed(1)}" cy="${(r + sin(a) * r1).toFixed(1)}" r="2.6" fill="${i % 3 ? c : c2}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${2 * r}" height="${2 * r}" viewBox="0 0 ${2 * r} ${2 * r}">${rays}</svg>`;
}

export async function renderSeasonCard(s: Shared, format: CardFormat, from: string) {
  const { world, lang } = s;
  const t: Theme = { ...THEMES[world], ...(world === "maison" ? MAISON_PALETTE[s.palette] : {}) };
  const w = worldById(world);
  const { c } = pour(s.cocktail, s.zero);
  const a = analyse(c.parts, c.method);
  const [W, H] = CARD_SIZE[format];
  const wide = format === "wide";
  const season = cardSeason(s.cocktail);
  const newYear = season.id === "yilbasi";
  const words = season.card;
  const year = words.big?.[lang] ?? String(newYearMoment(new Date()).getFullYear());
  const caps = world === "riviera" || world === "cosmos" || world === "boreal";
  const title = caps ? words.title[lang].toLocaleUpperCase(lang) : words.title[lang];
  const name = world === "riviera" ? upper(c.name, lang) : c.name[lang];
  const who = cleanName(from);
  const line = who ? words.from[lang].replace("{name}", who) : words.line[lang];
  const bar = w.bar[lang];

  const photo = await cardPhoto({
    world,
    palette: s.palette,
    drink: { id: c.id, glass: c.glass, ice: c.ice, garnish: c.garnish, color: a.color, opaque: a.opaque },
    w: W,
    h: H,
    ...(wide ? { x: 0.775, y: 0.9, tall: 0.68, side: "left" as const } : { x: 0.5, y: 0.56, tall: 0.4, side: "bottom" as const }),
    shade: t.bg,
    prop: season.id,
  });
  const logo = svgDataUri(svgString(<LogoMark size={64} />).replace(/currentColor/g, t.accent).replace(/var\(--bg\)/g, t.bg));
  const lights = svgDataUri(garland(W, t.accent, t.ink, t.muted, season.id));
  const b1 = svgDataUri(burst(wide ? 70 : 110, t.accent, t.ink));
  const b2 = svgDataUri(burst(wide ? 46 : 70, t.ink, t.accent));

  // numbers read best in the prose face where the display face is caps-only
  const yearFont = caps ? "prose" : "display";
  const fonts = await cardFonts(t, {
    display: title + name + year,
    body: line + bar + year,
    prose: year + line,
  });

  const pad = wide ? 64 : 72;
  return finish(new ImageResponse(
    (
      <div style={{ display: "flex", position: "relative", width: W, height: H, background: t.bg }}>
        <img src={photo} width={W} height={H} style={{ position: "absolute", top: 0, left: 0 }} />
        {newYear && <img src={b1} width={wide ? 150 : 210} height={wide ? 150 : 210} style={{ position: "absolute", top: wide ? 96 : 150, left: wide ? 610 : 70, opacity: 0.8 }} />}
        {newYear && <img src={b2} width={wide ? 96 : 130} height={wide ? 96 : 130} style={{ position: "absolute", top: wide ? 128 : 130, left: wide ? 480 : 300, opacity: 0.6 }} />}
        <img src={lights} width={W} height={120} style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", width: W, height: H, padding: `0 ${pad}px ${wide ? 48 : 60}px` }}>
          <span style={{ fontFamily: "body-tr, body", fontSize: wide ? 28 : 38, color: t.muted }}>{line}</span>
          <span style={{ fontFamily: "display-tr, display", fontSize: wide ? 84 : 124, lineHeight: 1.04, color: t.ink, marginTop: 10 }}>{title}</span>
          <span style={{ fontFamily: yearFont, fontSize: wide ? 84 : 124, lineHeight: 1.04, color: t.accent }}>{year}</span>
          <span style={{ fontFamily: "display-tr, display", fontSize: wide ? 36 : 50, color: t.ink, marginTop: 14 }}>{name}</span>
          <div style={{ display: "flex", alignItems: "center", marginTop: wide ? 26 : 40 }}>
            <img src={logo} width={wide ? 42 : 58} height={wide ? 42 : 58} />
            <span style={{ fontFamily: "brand", fontSize: wide ? 24 : 34, letterSpacing: 7, color: t.ink, marginLeft: 12 }}>GARNISH</span>
            <span style={{ fontFamily: "body-tr, body", fontSize: wide ? 21 : 28, color: t.muted, marginLeft: 26 }}>{fonts ? bar : fallbackLabel(bar)}</span>
          </div>
        </div>
      </div>
    ),
    { width: W, height: H, fonts },
  ), !!fonts);
}
