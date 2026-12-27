"use client";

import Link from "next/link";
import { useMemo } from "react";
import { GlassArt } from "@/components/GlassArt";
import { CardSender } from "@/components/CardSender";
import { Countdown } from "@/components/NewYear";
import { worldById } from "@/core/data/worlds";
import { analyse } from "@/core/balance";
import { usePrefs } from "@/lib/prefs";
import { cardSeason } from "@/lib/seasons";
import { readShare } from "@/lib/share";
import { nameLang } from "@/lib/ui";
import { pour } from "@/core/zero";

/** A season's card that arrived by link: who sent it, the glass in the sender's world, the way to its recipe. */
export function CardPage({ code, from }: { code: string; from: string }) {
  const { t, pick, world, palette, travel, jazzKey } = usePrefs();
  const s = useMemo(() => readShare(code), [code]);
  if (!s || s.creation) {
    return (
      <div className="page-head">
        <h1>404</h1>
        <p className="muted">{t("sharedMissing")}</p>
        <Link href="/season" className="btn">{t("seasonMenu")}</Link>
      </div>
    );
  }
  const w = worldById(s.world);
  const season = cardSeason(s.cocktail);
  const { c } = pour(s.cocktail, s.zero);
  const a = analyse(c.parts, c.method);
  const elsewhere = s.world !== world || (s.world === "maison" && s.palette !== palette);
  return (
    <>
      <section className="ny-letter">
        <span className="ny-kicker">{from ? pick(season.card.from).replace("{name}", from) : pick(season.card.anon)}</span>
        <h1>{pick(season.card.title)}</h1>
        <div className="ny-letter-glass">
          <GlassArt id={c.id} glass={c.glass} color={a.color} opaque={a.opaque} ice={c.ice} method={c.method} garnish={c.garnish} size={200} world={s.world} />
        </div>
        <h2 lang={nameLang(c.name)}>{pick(c.name)}</h2>
        <p className="muted">
          <span lang={nameLang(w.bar)}>{pick(w.bar)}</span> · <span lang={nameLang(w.name)}>{pick(w.name)}</span>
        </p>
        {season.id === "yilbasi" && <Countdown />}
        <div className="row-gap ny-actions">
          <Link className="btn" href={`/cocktails/${s.cocktail.id}`}>
            {t("cardOpen")}
          </Link>
          {elsewhere && !(s.world === "jazz" && !jazzKey) && (
            <button className="btn ghost" onClick={() => travel(s.world, s.world === "maison" ? { palette: s.palette } : {})}>
              {t("goWorld")} · <span lang="en">{pick(w.name)}</span>
            </button>
          )}
        </div>
      </section>
      <CardSender key={season.id} season={season} title={t("cardMine")} />
    </>
  );
}
