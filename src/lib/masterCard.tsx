/**
 * The Usta card (Ustalık Yolu, roadmap 1.5): a certificate for finishing the Mastery Path, in the
 * visitor's world. The world's frame and colours (card.tsx) around a sheet of paper, on it
 * "Usta" in the world's display face, the name, the line, the six family stamps in the world's
 * ink and the day. 1080×1350, the story format. Served by /api/usta; nothing is stored, the
 * name is cleaned like the New Year card's (letters only, 32).
 */
import { ImageResponse } from "next/og";
import { InkStamp, INK } from "@/components/inkStamp";
import { FAMILY_SHORT, FamilyMotif, dotted } from "@/components/MasteryStamp";
import { LogoMark } from "@/core/components/Logo";
import { worldById } from "@/core/data/worlds";
import type { Lang, PaletteId, WorldId } from "@/core/types";
import { brand, CARD_SIZE, frameSvg, loadFont, MAISON_PALETTE, THEMES, upper, type Font, type Theme } from "@/lib/card";
import { LESSONS, ROMAN } from "@/lib/mastery";
import { cleanName } from "@/lib/newyear";
import { svgDataUri, svgString } from "@/lib/svgString";

const WORDS = {
  tr: { kicker: "GARNISH · USTALIK YOLU", title: "Usta", line: "Altı aile, on sekiz içki; hepsi kendi elinle.", stamp: "USTALIK" },
  en: { kicker: "GARNISH · MASTERY PATH", title: "Master", line: "Six families, eighteen drinks, every one by your own hand.", stamp: "MASTERY" },
};
const PAPER = "#f3ecdc";

export interface MasterCard {
  world: WorldId;
  palette: PaletteId;
  lang: Lang;
  name: string;
  day: string; // YYYY-MM-DD or ""
}

export async function renderMasterCard(m: MasterCard) {
  const { world, lang } = m;
  const t: Theme = { ...THEMES[world], ...(world === "maison" ? MAISON_PALETTE[m.palette] : {}) };
  const words = WORDS[lang];
  const ink = INK[world];
  const [W, H] = CARD_SIZE.tall;
  const name = cleanName(m.name);
  const caps = world === "riviera" || world === "cosmos" || world === "boreal";
  const title = caps ? words.title.toLocaleUpperCase(lang) : words.title;
  const bar = upper(worldById(world).bar, lang);
  const day = /^\d{4}-\d{2}-\d{2}$/.test(m.day) ? dotted(m.day) : "";

  const frame = svgDataUri(frameSvg(world, t, W, H));
  const logo = svgDataUri(svgString(<LogoMark size={64} />).replace(/currentColor/g, t.accent).replace(/var\(--bg\)/g, t.bg));
  const crest = svgDataUri(svgString(<LogoMark size={64} />).replace(/currentColor/g, ink).replace(/var\(--bg\)/g, PAPER));
  const stamps = LESSONS.map((x, n) =>
    svgDataUri(
      svgString(<InkStamp world={world} top={FAMILY_SHORT[x.root]} bottom={`${words.stamp} · ${ROMAN[n]}`} when="" seed={`${world}${x.root}`} size={190} uid={`c${n}`} rough={false} inner motif={<FamilyMotif root={x.root} />} />)
        .replace(/currentColor/g, ink)
        .replace(/var\(--paper, #f3ecdc\)/g, PAPER),
    ),
  );

  const fontsWanted: [Font, string][] = [
    [t.display, title],
    [t.prose, name + words.line + day],
    [t.body, words.kicker + bar + day + "0123456789."],
    [brand, "GARNISHCOCKTAILWORLDS"],
  ];
  const loaded = await Promise.all(fontsWanted.map(([f, text]) => loadFont(f, text)));
  const roles = ["display", "prose", "body", "brand"];
  const fonts = loaded.flatMap((data, i) => (data ? [{ name: roles[i], data, weight: 400 as const, style: "normal" as const }] : []));

  return new ImageResponse(
    (
      <div style={{ display: "flex", position: "relative", width: W, height: H, background: t.bg }}>
        <img src={frame} width={W} height={H} style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: W, height: H, padding: "120px 110px 86px" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: 860,
              padding: "48px 56px 40px",
              background: PAPER,
              borderRadius: 10,
              border: `2px solid ${ink}`,
              boxShadow: "0 30px 60px -20px rgba(0,0,0,0.85)",
              color: "#2a2218",
            }}
          >
            <span style={{ fontFamily: "body", fontSize: 24, letterSpacing: 6, color: "#66573f" }}>{words.kicker}</span>
            <img src={crest} width={86} height={86} style={{ marginTop: 22 }} />
            <span style={{ fontFamily: "display", fontSize: 150, lineHeight: 1.05, color: ink, marginTop: 8 }}>{title}</span>
            <span style={{ fontFamily: "prose", fontSize: 54, color: "#2a2218", marginTop: 6, minHeight: 64, textAlign: "center" }}>{name}</span>
            <div style={{ display: "flex", width: 520, height: 2, background: ink, opacity: 0.5, marginTop: 14 }} />
            <span style={{ fontFamily: "prose", fontSize: 30, color: "#4a3e2c", marginTop: 18, textAlign: "center" }}>{words.line}</span>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", width: 720, marginTop: 26 }}>
              {stamps.map((s, i) => (
                <img key={i} src={s} width={190} height={190} style={{ margin: "4px 22px" }} />
              ))}
            </div>
            {day && <span style={{ fontFamily: "body", fontSize: 28, letterSpacing: 4, color: "#4a3e2c", marginTop: 14 }}>{day}</span>}
          </div>
          <div style={{ display: "flex", alignItems: "center", width: 860, marginTop: "auto" }}>
            <img src={logo} width={58} height={58} />
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 12 }}>
              <span style={{ fontFamily: "brand", fontSize: 34, letterSpacing: 8, color: t.ink }}>GARNISH</span>
              <span style={{ fontFamily: "brand", fontSize: 14, letterSpacing: 5, color: t.muted }}>COCKTAIL WORLDS</span>
            </div>
            <span style={{ marginLeft: "auto", fontFamily: "body", fontSize: 24, letterSpacing: 2, color: t.muted }}>{bar}</span>
          </div>
        </div>
      </div>
    ),
    { width: W, height: H, fonts, headers: { "cache-control": "public, max-age=3600, s-maxage=86400" } },
  );
}
