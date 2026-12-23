"use client";

import Link from "next/link";
import { useMemo } from "react";
import { GlassArt } from "@/components/GlassArt";
import { Countdown, NewYearCardSender } from "@/components/NewYear";
import { Ornament } from "@/components/Ornament";
import { worldById } from "@/core/data/worlds";
import { analyse } from "@/core/balance";
import { usePrefs } from "@/lib/prefs";
import { readShare } from "@/lib/share";
import { nameLang } from "@/lib/ui";
import { pour } from "@/core/zero";

/** A New Year card that arrived by link: who sent it, the glass in the sender's world, the way to its recipe. */
export function NewYearCardPage({ code, from }: { code: string; from: string }) {
  const { t, pick, world, palette, travel, jazzKey } = usePrefs();
  const s = useMemo(() => readShare(code), [code]);
  if (!s || s.creation) {
    return (
      <div className="page-head">
        <h1>404</h1>
        <p className="muted">{t("sharedMissing")}</p>
        <Link href="/takvim" className="btn">{t("nav_advent")}</Link>
      </div>
    );
  }
  const w = worldById(s.world);
  const { c } = pour(s.cocktail, s.zero);
  const a = analyse(c.parts, c.method);
  const elsewhere = s.world !== world || (s.world === "maison" && s.palette !== palette);
  return (
    <>
      <section className="ny-letter">
        <Ornament />
        <span className="ny-kicker">{from ? t("cardFor", { name: from }) : t("cardForAnon")}</span>
        <h1>{t("openingTitle")}</h1>
        <div className="ny-letter-glass">
          <GlassArt id={c.id} glass={c.glass} color={a.color} opaque={a.opaque} ice={c.ice} method={c.method} garnish={c.garnish} size={200} world={s.world} />
        </div>
        <h2 lang={nameLang(c.name)}>{pick(c.name)}</h2>
        <p className="muted">
          <span lang={nameLang(w.bar)}>{pick(w.bar)}</span> · <span lang={nameLang(w.name)}>{pick(w.name)}</span>
        </p>
        <Countdown />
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
      <NewYearCardSender title={t("cardMine")} />
    </>
  );
}
