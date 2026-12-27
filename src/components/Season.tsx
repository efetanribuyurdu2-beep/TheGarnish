"use client";

/**
 * The season layer (src/lib/seasons.ts), drawn once and coloured by the world's own
 * tokens (--accent, --accent2, --ink, --emblem), so a season never needs nine designs:
 *  SeasonLayer  – the decoration over the world's backdrop (a garland of lights with
 *                 the world's emblem hanging from it); still apart from a slow twinkle
 *  SeasonBadge  – the badge kept for the Journal
 *  SeasonTeaser – the home page's invitation to the season's menu
 */
import Link from "next/link";
import { usePrefs } from "@/lib/prefs";
import { badgeKey, daysToEnd, inSeason, seasonDates, seasonYear, type Season } from "@/lib/seasons";
import { useSeason } from "@/lib/useSeason";
import { useToday } from "@/lib/useToday";
import type { Lang, SeasonId } from "@/core/types";
import { cos, sin } from "@/lib/trig";

// ── the garland: four swags across the screen, seven lights on each
const SWAGS = 4;
const LIGHTS = 7;
const SAG = 34; // px
const TOP = 6; // px
const sagAt = (t: number) => TOP + SAG * 4 * t * (1 - t);
const WIRE = Array.from({ length: SWAGS }, (_, i) => {
  const x0 = (i * 1000) / SWAGS;
  const x1 = ((i + 1) * 1000) / SWAGS;
  return `M${x0} ${TOP} Q${(x0 + x1) / 2} ${TOP + SAG * 2} ${x1} ${TOP}`;
}).join(" ");
const BULBS = Array.from({ length: SWAGS * LIGHTS }, (_, k) => {
  const swag = Math.floor(k / LIGHTS);
  const t = ((k % LIGHTS) + 0.5) / LIGHTS;
  return { x: ((swag + t) * 100) / SWAGS, y: sagAt(t) + 2, c: k % 3, d: ((k * 7) % 11) * 0.31 };
});
// the world's emblem hangs from the low point of the two outer swags, clear of the page's own title ornaments
const PENDANTS = [0, SWAGS - 1].map((swag, i) => ({ x: ((swag + 0.5) * 100) / SWAGS, y: sagAt(0.5) + 3, h: i ? 30 : 18 }));

export function SeasonLayer({ off }: { off?: boolean }) {
  const season = useSeason();
  if (!season) return null;
  return (
    <div className={`season-layer sl-${season.id} ${off ? "off" : ""}`} aria-hidden>
      <svg className="sl-wire" viewBox="0 0 1000 100" preserveAspectRatio="none">
        <path d={WIRE} vectorEffect="non-scaling-stroke" />
      </svg>
      {PENDANTS.map((p, i) => (
        <span key={i} className="sl-pendant" style={{ left: `${p.x}%`, top: p.y, ["--h" as string]: `${p.h}px` }} />
      ))}
      {BULBS.map((b, i) => (
        <i key={i} className="sl-bulb" data-c={b.c} style={{ left: `${b.x}%`, top: b.y, animationDelay: `${b.d}s` }} />
      ))}
    </div>
  );
}

/** the medal's sign: a firework, a snowdrop, a rose */
const MOTIF: Record<SeasonId, React.ReactNode> = {
  yilbasi: (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        const r = i % 2 ? 10 : 13;
        return <line key={i} x1={50 + cos(a) * 5} y1={32 + sin(a) * 5} x2={50 + cos(a) * r} y2={32 + sin(a) * r} stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />;
      })}
      <circle cx="50" cy="32" r="2" fill="currentColor" />
    </>
  ),
  ocak: (
    <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M40 46C39 34 41 21 49 18c5-2 8 1 8 5" />
      <circle cx="57" cy="24.5" r="1.8" fill="currentColor" />
      <path d="M57 27c-7 3-9 9-7 14 4-2 6-6 7-14zM57 27c7 3 9 9 7 14-4-2-6-6-7-14zM54.5 37.5c1 3 1.6 4.5 2.5 6.5 1-2 1.6-3.5 2.5-6.5" />
      <path d="M40 46c-4-6-4-12-2-17" />
    </g>
  ),
  sevgililer: (
    <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M50 25c3-2 6 0 5 3s-6 4-8 1 1-8 6-8 9 5 7 10-8 7-13 4-6-10-2-14" />
      <path d="M41 24c-3 6-1 13 9 15 10-2 12-9 9-15M50 39v8M50 44c3-3 6-3 8-2-1 3-4 4-8 2z" />
    </g>
  ),
};

/** The badge: a medal with the year, drawn in one ink (the world's accent by default). */
export function SeasonBadge({ season, year, lang, size = 78, ink = "var(--accent)", earned = true }: { season: Season; year: number; lang: Lang; size?: number; ink?: string; earned?: boolean }) {
  const label = season.name[lang].toLocaleUpperCase(lang === "tr" ? "tr-TR" : "en-GB");
  return (
    <svg className={`season-badge ${earned ? "" : "unearned"}`} viewBox="0 0 100 100" width={size} height={size} style={{ color: ink }} aria-hidden>
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="50" cy="50" r="40.5" fill="none" stroke="currentColor" strokeWidth=".8" strokeDasharray="1.6 2.6" />
      {MOTIF[season.id]}
      <text x="50" y="66" textAnchor="middle" fontSize="21" fill="currentColor" style={{ fontFamily: "var(--font-brand)", fontWeight: 600 }}>
        {year}
      </text>
      <text x="50" y="79" textAnchor="middle" fontSize={label.length > 10 ? 5.6 : 7} letterSpacing="1.2" fill="currentColor" style={{ fontFamily: "var(--font-body)" }}>
        {label}
      </text>
    </svg>
  );
}

/** Home: the host's line for the season and the way to its menu. */
export function SeasonTeaser() {
  const season = useSeason();
  const { world, pick, t, lang, badges } = usePrefs();
  const today = useToday();
  if (!season) return null;
  const w = world ?? "maison";
  const earned = !!badges?.[badgeKey(season, today)];
  return (
    <Link href="/season" className={`season-teaser ${earned ? "done" : ""}`}>
      <SeasonBadge season={season} year={seasonYear(season, today)} lang={lang} size={74} earned={earned} />
      <span>
        <span className="eyebrow" lang={lang}>
          {pick(season.name)} · {countdown(season, t, today, lang)}
        </span>
        <b>{pick(season.host[w])}</b>
      </span>
      <span className="season-teaser-go">{t("seasonOpen")} →</span>
    </Link>
  );
}

/** "21 days left", or for New Year's Eve the days to the new year. `d` comes from useToday() while rendering. */
export function countdown(season: Season, t: ReturnType<typeof usePrefs>["t"], d: Date, lang: Lang): string {
  if (!inSeason(season, d)) return seasonDates(season, lang); // previewed out of its dates (?mevsim=)
  const n = daysToEnd(season, d);
  if (season.id === "yilbasi") return n === 0 ? t("seasonNewYearDay") : n === 1 ? t("seasonNewYearEve") : t("seasonNewYear", { n });
  return n === 0 ? t("seasonLastDay") : t("seasonDays", { n });
}
