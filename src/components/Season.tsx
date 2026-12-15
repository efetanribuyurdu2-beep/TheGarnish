"use client";

/**
 * The season layer (src/lib/seasons.ts), drawn once and coloured by the world's own
 * tokens (--accent, --accent2, --ink, --emblem), so a season never needs nine designs:
 *  SeasonLayer  – the decoration over the world's backdrop (a garland of lights with
 *                 the world's emblem hanging from it); still apart from a slow twinkle
 *  SeasonPoster – the season's poster
 *  SeasonBadge  – the badge kept for the Journal
 *  SeasonTeaser – the home page's invitation to the season's menu
 */
import Link from "next/link";
import { worldById } from "@/core/data/worlds";
import { usePrefs } from "@/lib/prefs";
import { badgeKey, daysToEnd, seasonYear, type Season } from "@/lib/seasons";
import { useSeason } from "@/lib/useSeason";
import { useToday } from "@/lib/useToday";
import type { Lang, WorldId } from "@/core/types";
import { nameLang } from "@/lib/ui";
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

/** The badge: a medal with the year, drawn in one ink (the world's accent by default). */
export function SeasonBadge({ season, year, lang, size = 78, ink = "var(--accent)", earned = true }: { season: Season; year: number; lang: Lang; size?: number; ink?: string; earned?: boolean }) {
  const label = season.name[lang].toLocaleUpperCase(lang === "tr" ? "tr-TR" : "en-GB");
  return (
    <svg className={`season-badge ${earned ? "" : "unearned"}`} viewBox="0 0 100 100" width={size} height={size} style={{ color: ink }} aria-hidden>
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="50" cy="50" r="40.5" fill="none" stroke="currentColor" strokeWidth=".8" strokeDasharray="1.6 2.6" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        const r = i % 2 ? 10 : 13;
        return <line key={i} x1={50 + cos(a) * 5} y1={32 + sin(a) * 5} x2={50 + cos(a) * r} y2={32 + sin(a) * r} stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />;
      })}
      <circle cx="50" cy="32" r="2" fill="currentColor" />
      <text x="50" y="66" textAnchor="middle" fontSize="21" fill="currentColor" style={{ fontFamily: "var(--font-brand)", fontWeight: 600 }}>
        {year}
      </text>
      <text x="50" y="79" textAnchor="middle" fontSize={label.length > 10 ? 5.6 : 7} letterSpacing="1.2" fill="currentColor" style={{ fontFamily: "var(--font-body)" }}>
        {label}
      </text>
    </svg>
  );
}

/** Fireworks for the poster: rays and sparks from a centre, in the world's two accents. */
function Burst({ x, y, r, rays, cls }: { x: number; y: number; r: number; rays: number; cls: string }) {
  return (
    <g className={cls}>
      {Array.from({ length: rays }, (_, i) => {
        const a = (i / rays) * Math.PI * 2;
        const long = i % 2 === 0;
        const r0 = r * 0.28;
        const r1 = r * (long ? 1 : 0.72);
        return (
          <g key={i}>
            <line x1={x + cos(a) * r0} y1={y + sin(a) * r0} x2={x + cos(a) * r1} y2={y + sin(a) * r1} strokeLinecap="round" />
            <circle cx={x + cos(a) * (r1 + 4)} cy={y + sin(a) * (r1 + 4)} r={long ? 1.6 : 1.1} />
          </g>
        );
      })}
    </g>
  );
}

/** The season's poster: the year, the title and the world's bar, over fireworks and a garland. */
export function SeasonPoster({ season, world }: { season: Season; world: WorldId }) {
  const { pick, lang } = usePrefs();
  const w = worldById(world);
  const year = seasonYear(season, useToday());
  return (
    <figure className={`season-poster sp-${season.id}`}>
      <svg className="sp-art" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <rect className="sp-frame" x="10" y="10" width="280" height="380" />
        <rect className="sp-frame thin" x="16" y="16" width="268" height="368" />
        <path className="sp-wire" d="M16 34 Q83 78 150 34 Q217 78 284 34" />
        {[0.12, 0.25, 0.38, 0.62, 0.75, 0.88].map((t, i) => {
          const half = t < 0.5 ? t * 2 : (t - 0.5) * 2;
          const x = 16 + t * 268;
          const y = 34 + 44 * half * (1 - half) * 2;
          return <circle key={i} className={`sp-bulb c${i % 3}`} cx={x} cy={y + 4} r="3.4" />;
        })}
        <Burst x={78} y={128} r={44} rays={16} cls="sp-burst a" />
        <Burst x={226} y={104} r={34} rays={14} cls="sp-burst b" />
        <Burst x={180} y={182} r={22} rays={12} cls="sp-burst a" />
        <Burst x={58} y={226} r={16} rays={10} cls="sp-burst b" />
        <path className="sp-thread" d="M150 34 V58" />
        <path className="sp-rule" d="M70 352 H230" />
      </svg>
      <span className="sp-emblem" aria-hidden />
      <figcaption>
        <span className="sp-kicker" lang={nameLang(w.bar)}>
          {pick(w.bar)}
        </span>
        <b className="sp-title" lang={lang}>
          {pick(season.name)}
        </b>
        <span className="sp-year">{year}</span>
        <span className="sp-foot">31 · 12 · 00:00</span>
      </figcaption>
    </figure>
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
          {pick(season.name)} · {countdown(season, t, today)}
        </span>
        <b>{pick(season.host[w])}</b>
      </span>
      <span className="season-teaser-go">{t("seasonOpen")} →</span>
    </Link>
  );
}

/** "21 days left", or for New Year's Eve the days to the new year. `d` comes from useToday() while rendering. */
export function countdown(season: Season, t: ReturnType<typeof usePrefs>["t"], d: Date): string {
  const n = daysToEnd(season, d);
  if (season.id === "yilbasi") return n === 0 ? t("seasonNewYearDay") : n === 1 ? t("seasonNewYearEve") : t("seasonNewYear", { n });
  return n === 0 ? t("seasonLastDay") : t("seasonDays", { n });
}
