"use client";

import Link from "next/link";
import { CocktailCard } from "@/components/CocktailCard";
import { NewYearCardSender } from "@/components/NewYear";
import { Echo } from "@/components/Echo";
import { Ornament } from "@/components/Ornament";
import { countdown, SeasonBadge, SeasonPoster } from "@/components/Season";
import { worldById } from "@/core/data/worlds";
import { seasonDrinks } from "@/lib/catalog";
import { usePrefs } from "@/lib/prefs";
import { badgeKey, daysToStart, seasonById, SEASONS, seasonYear } from "@/lib/seasons";
import { useSeason } from "@/lib/useSeason";
import { useToday } from "@/lib/useToday";
import { nameLang } from "@/lib/ui";
import { isZeroCocktail } from "@/core/zero";

/** The season's page: its poster, the host's line in this world, its menu and its badge. */
export default function SeasonPage() {
  const { t, pick, lang, world, badges, zero } = usePrefs();
  const active = useSeason();
  const today = useToday();
  const season = active ?? SEASONS[0];
  const w = worldById(world ?? "maison");
  const key = badgeKey(season, today);
  const earned = !!badges?.[key];
  // in 0% mode the alcohol-free originals come first
  const drinks = seasonDrinks(season.id).sort((a, b) => (zero ? Number(isZeroCocktail(b)) - Number(isZeroCocktail(a)) : 0));
  const past = Object.keys(badges ?? {}).filter((k) => k !== key).sort().reverse();

  return (
    <>
      <header className="page-head">
        <Ornament />
        <span className="eyebrow" lang={lang}>
          {pick(season.name)} · {active ? countdown(season, t, today) : t("seasonMenu")}
        </span>
        <h1>{pick(season.tagline)}</h1>
        <Echo text={pick(season.tagline)} />
        <p>{pick(season.intro)}</p>
        {!active && <p className="muted">{t("seasonClosed", { name: pick(season.name), n: daysToStart(season, today) })}</p>}
      </header>

      <section className="season-hero">
        <SeasonPoster season={season} world={w.id} />
        <div className="season-side">
          <blockquote className="season-host">
            <span className="eyebrow">
              {t("seasonHost")} · <span lang={nameLang(w.bar)}>{pick(w.bar)}</span>
            </span>
            <p>{pick(season.host[w.id])}</p>
          </blockquote>
          {active && (
            <div className={`season-task ${earned ? "done" : ""}`}>
              <SeasonBadge season={season} year={seasonYear(season, today)} lang={lang} size={96} earned={earned} />
              <div>
                <span className="eyebrow">{t("seasonTask")}</span>
                <p>{earned ? t("seasonEarned") : pick(season.task)}</p>
              </div>
            </div>
          )}
          {past.length > 0 && (
            <div className="season-past">
              {past.map((k) => {
                const [id, year] = k.split("-");
                const s = seasonById(id);
                return s ? <SeasonBadge key={k} season={s} year={Number(year)} lang={lang} size={56} /> : null;
              })}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <h2>{t("seasonMenu")}</h2>
        <div className="grid">
          {drinks.map((c) => (
            <CocktailCard key={c.id} c={c} />
          ))}
        </div>
      </section>

      {active?.id === "yilbasi" && (
        <>
          <section className="section ny-season-cal">
            <Link href="/takvim" className="btn">
              {t("openingCalendar")} →
            </Link>
          </section>
          <NewYearCardSender />
        </>
      )}
    </>
  );
}
