/**
 * The New Year card: a glass sent to a friend for the new year, dressed in the sender's world.
 * The same card system as the recipe card (card.tsx: the world's frame, colours and fonts),
 * with a garland across the top, a few bursts of fireworks, "Happy New Year", the year,
 * the glass, its name and who sent it. Served by /api/card?c=<code>&ny=<name>.
 */
import { ImageResponse } from "next/og";
import { GlassSvg } from "@/core/components/glassSvg";
import { LogoMark } from "@/core/components/Logo";
import { worldById } from "@/core/data/worlds";
import { analyse } from "@/core/balance";
import { brand, CARD_SIZE, frameSvg, loadFont, MAISON_PALETTE, THEMES, upper, type CardFormat, type Font, type Theme } from "@/lib/card";
import { cleanName, newYearMoment } from "@/lib/newyear";
import type { Shared } from "@/lib/share";
import { svgDataUri, svgString } from "@/lib/svgString";
import { cos, sin } from "@/lib/trig";
import { pour } from "@/core/zero";

const WORDS = {
  tr: { title: "Mutlu Yıllar", from: (n: string) => `${n} sana bu kadehi gönderdi`, anon: "Yeni yıla bir kadeh" },
  en: { title: "Happy New Year", from: (n: string) => `${n} sent you this glass`, anon: "A glass for the new year" },
};

function garland(W: number, accent: string, ink: string, second: string) {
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

export async function renderNewYearCard(s: Shared, format: CardFormat, from: string) {
  const { world, lang } = s;
  const t: Theme = { ...THEMES[world], ...(world === "maison" ? MAISON_PALETTE[s.palette] : {}) };
  const w = worldById(world);
  const { c } = pour(s.cocktail, s.zero);
  const a = analyse(c.parts, c.method);
  const [W, H] = CARD_SIZE[format];
  const wide = format === "wide";
  const words = WORDS[lang];
  const year = String(newYearMoment(new Date()).getFullYear());
  const caps = world === "riviera" || world === "cosmos" || world === "boreal";
  const title = caps ? words.title.toLocaleUpperCase(lang) : words.title;
  const name = world === "riviera" ? upper(c.name, lang) : c.name[lang];
  const who = cleanName(from);
  const line = who ? words.from(who) : words.anon;
  const bar = w.bar[lang];

  const glassW = wide ? 300 : 440;
  const glass = svgDataUri(svgString(<GlassSvg glass={c.glass} color={a.color} opaque={a.opaque} ice={c.ice} method={c.method} garnish={c.garnish} size={glassW} animate={false} world={world} uid="nycard" />));
  const logo = svgDataUri(svgString(<LogoMark size={64} />).replace(/currentColor/g, t.accent).replace(/var\(--bg\)/g, t.bg));
  const frame = svgDataUri(frameSvg(world, t, W, H));
  const lights = svgDataUri(garland(W, t.accent, t.ink, t.muted));
  const b1 = svgDataUri(burst(wide ? 70 : 110, t.accent, t.ink));
  const b2 = svgDataUri(burst(wide ? 46 : 70, t.ink, t.accent));

  // numbers read best in the prose face where the display face is caps-only
  const yearFont = caps ? "prose" : "display";
  const fontsWanted: [Font, string][] = [
    [t.display, title + name + year],
    [t.body, line + bar + year],
    [t.prose, year + line],
    [brand, "GARNISHCOCKTAILWORLDS"],
  ];
  const loaded = await Promise.all(fontsWanted.map(([f, text]) => loadFont(f, text)));
  const roles = ["display", "body", "prose", "brand"];
  const fonts = loaded.flatMap((data, i) => (data ? [{ name: roles[i], data, weight: 400 as const, style: "normal" as const }] : []));

  const footer = (
    <div style={{ display: "flex", alignItems: "center", width: "100%", marginTop: "auto" }}>
      <img src={logo} width={wide ? 42 : 58} height={wide ? 42 : 58} />
      <div style={{ display: "flex", flexDirection: "column", marginLeft: 12 }}>
        <span style={{ fontFamily: "brand", fontSize: wide ? 24 : 34, letterSpacing: 8, color: t.ink }}>GARNISH</span>
        <span style={{ fontFamily: "brand", fontSize: wide ? 11 : 14, letterSpacing: 5, color: t.muted }}>COCKTAIL WORLDS</span>
      </div>
      <span style={{ marginLeft: "auto", fontFamily: "body", fontSize: wide ? 20 : 26, color: t.muted }}>{bar}</span>
    </div>
  );

  const heading = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: wide ? "flex-start" : "center" }}>
      <span style={{ fontFamily: "display", fontSize: wide ? 66 : 100, lineHeight: 1.05, color: t.ink }}>{title}</span>
      <span style={{ fontFamily: yearFont, fontSize: wide ? 120 : 190, lineHeight: 1, color: t.accent, letterSpacing: 6, marginTop: 4 }}>{year}</span>
    </div>
  );
  const drink = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: wide ? "flex-start" : "center", marginTop: wide ? 18 : 26 }}>
      <span style={{ fontFamily: "body", fontSize: wide ? 28 : 38, color: t.ink }}>{line}</span>
      <span style={{ fontFamily: "display", fontSize: wide ? 40 : 58, color: t.ink, marginTop: 6, textAlign: wide ? "left" : "center", maxWidth: wide ? 600 : 860 }}>{name}</span>
    </div>
  );

  const body = wide ? (
    <div style={{ display: "flex", width: W, height: H, padding: "120px 84px 56px 70px" }}>
      <div style={{ display: "flex", width: 340, alignItems: "center", justifyContent: "center" }}>
        <img src={glass} width={glassW} height={(glassW * 160) / 120} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, marginLeft: 40 }}>
        {heading}
        {drink}
        {footer}
      </div>
    </div>
  ) : (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: W, height: H, padding: "170px 100px 80px" }}>
      {heading}
      <img src={glass} width={glassW * 0.8} height={(glassW * 0.8 * 160) / 120} style={{ marginTop: 20 }} />
      {drink}
      <div style={{ display: "flex", width: 860, marginTop: "auto" }}>{footer}</div>
    </div>
  );

  return new ImageResponse(
    (
      <div style={{ display: "flex", position: "relative", width: W, height: H, background: t.bg }}>
        <img src={frame} width={W} height={H} style={{ position: "absolute", top: 0, left: 0 }} />
        <img src={b1} width={wide ? 140 : 150} height={wide ? 140 : 150} style={{ position: "absolute", top: wide ? 110 : 130, right: wide ? 70 : 34, opacity: 0.8 }} />
        <img src={b2} width={wide ? 92 : 120} height={wide ? 92 : 120} style={wide ? { position: "absolute", top: 220, right: 220, opacity: 0.6 } : { position: "absolute", top: 160, left: 40, opacity: 0.6 }} />
        <img src={lights} width={W} height={120} style={{ position: "absolute", top: 0, left: 0 }} />
        {body}
      </div>
    ),
    { width: W, height: H, fonts, headers: { "cache-control": "public, max-age=3600, s-maxage=86400" } },
  );
}
