"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CardSender } from "@/components/CardSender";
import { countdown, SeasonBadge } from "@/components/Season";
import { analyse } from "@/core/balance";
import { ingredientById } from "@/core/data/ingredients";
import { worldById } from "@/core/data/worlds";
import type { SeasonId } from "@/core/types";
import { isZeroCocktail } from "@/core/zero";
import { seasonDrinks } from "@/lib/catalog";
import { usePrefs } from "@/lib/prefs";
import { badgeKey, daysToStart, nearestSeason, seasonById, seasonDates, SEASONS, seasonYear } from "@/lib/seasons";
import { drinkThumb } from "@/lib/stage/assets";
import { trayScene } from "@/lib/stage/scenes";
import { useScene } from "@/lib/stage/useScene";
import { nameLang } from "@/lib/ui";
import { useSeason } from "@/lib/useSeason";
import { useToday } from "@/lib/useToday";

/** The season's page: its flowers and three of its glasses on this world's bar, the host's line, the menu, the badge, the card; under them the year's seasons. */
export default function SeasonPage() {
  const { t, pick, lang, world, badges, zero, set } = usePrefs();
  const router = useRouter();
  const active = useSeason();
  const today = useToday();
  const [look, setLook] = useState<SeasonId | null>(null);
  const season = seasonById(look) ?? active ?? nearestSeason(today);
  const on = season.id === active?.id;
  const w = worldById(world ?? "maison");
  const key = badgeKey(season, today);
  const earned = !!badges?.[key];
  // in 0% mode the alcohol-free originals come first
  const drinks = seasonDrinks(season.id).sort((a, b) => (zero ? Number(isZeroCocktail(b)) - Number(isZeroCocktail(a)) : 0));
  const past = Object.keys(badges ?? {}).filter((k) => k !== key).sort().reverse();
  useScene(() => trayScene(w.id, season.trio, (id) => router.push(`/cocktails/${id}`), season.id), `${w.id}|${season.id}`);

  const show = (id: SeasonId) => {
    setLook(id);
    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <article className="drinkpage season-page">
      <header className="detail-head">
        <span className="eyebrow" lang={lang}>
          {pick(season.name)} · {on ? countdown(season, t, today, lang) : seasonDates(season, lang)}
        </span>
        <h1>{pick(season.tagline)}</h1>
        <p>{pick(season.intro)}</p>
        {!on && <p className="muted">{t("seasonClosed", { name: pick(season.name), n: daysToStart(season, today) })}</p>}
      </header>
      <p className="rh-host">
        {pick(season.host[w.id])}
        <small>
          {t("seasonHost")} · <span lang={nameLang(w.bar)}>{pick(w.bar)}</span>
        </small>
      </p>
      {season.id === "ocak" && (zero ? <p className="muted">{t("seasonZeroIs")}</p> : <button className="btn" onClick={() => set({ zero: true })}>{t("seasonZeroOn")}</button>)}

      <section>
        <h2>{t("seasonMenu")}</h2>
        <ul className="rh-three">
          {drinks.map((c) => {
            const proof = Math.round(analyse(c.parts, c.method).abv * 100);
            return (
              <li key={c.id}>
                <Link href={`/cocktails/${c.id}`}>
                  <span className="rh-thumb">
                    <img src={drinkThumb(c.id)} alt="" loading="lazy" />
                  </span>
                  <span>
                    <b lang={nameLang(c.name)}>{pick(c.name)}</b>
                    <small>{c.parts.slice(0, 3).map((p) => pick(ingredientById(p.id)!.name)).join(", ")}</small>
                  </span>
                  <i>{isZeroCocktail(c) ? t("seasonZero") : lang === "tr" ? `%${proof}` : `${proof}%`}</i>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {(on || past.length > 0) && (
        <section>
          {on && (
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
        </section>
      )}

      {on && season.id === "yilbasi" && (
        <p>
          <Link href="/takvim" className="btn">
            {t("openingCalendar")} →
          </Link>
        </p>
      )}
      {on && <CardSender key={season.id} season={season} />}

      <section>
        <h2>{t("seasonYear")}</h2>
        <ul className="rh-three season-year">
          {[...SEASONS].sort((a, b) => daysToStart(a, today) - daysToStart(b, today)).map((s) => (
            <li key={s.id}>
              <button type="button" aria-pressed={s.id === season.id} onClick={() => show(s.id)}>
                <span className="rh-thumb">
                  <img src={drinkThumb(s.trio[0])} alt="" loading="lazy" />
                </span>
                <span>
                  <b lang={lang}>{pick(s.name)}</b>
                  <small>
                    {seasonDates(s, lang)} · {t("seasonDrinksN", { n: seasonDrinks(s.id).length })}
                  </small>
                </span>
                <i>{s.id === active?.id || daysToStart(s, today) === 0 ? t("seasonOnNow") : t("seasonIn", { n: daysToStart(s, today) })}</i>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
