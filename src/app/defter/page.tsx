"use client";

import Link from "next/link";
import { CocktailCard } from "@/components/CocktailCard";
import { Echo } from "@/components/Echo";
import { PalateJournal } from "@/components/Journal";
import { Ornament } from "@/components/Ornament";
import { PassportStamp } from "@/components/PassportStamp";
import { SeasonBadge } from "@/components/Season";
import { SecretSeal } from "@/components/SecretSeal";
import { WORLDS } from "@/core/data/worlds";
import { findCocktail } from "@/lib/catalog";
import { usePrefs, type StampKind } from "@/lib/prefs";
import { seasonById } from "@/lib/seasons";
import type { Cocktail, WorldId } from "@/core/types";

/**
 * Defter (the Journal), the fifth tab: what the visitor has kept, in one place. The
 * drinks they saved, the signatures they made, and what they earned along the way
 * (season badges, passport stamps, the weekly secret's seals). First comes the Palate
 * Journal (roadmap 1.4, src/components/Journal.tsx): drinks made or had, stars, notes, photos,
 * and the palate map they draw.
 */
export default function JournalPage() {
  const { favourites, creations, stamps, secrets, badges, world, lang, t, traveller } = usePrefs();
  const saved = favourites.map((id) => findCocktail(id, creations)).filter((c): c is Cocktail => !!c && !c.author);
  const stampList = Object.entries(stamps)
    .map(([k, date]) => ({ w: k.split(":")[0] as WorldId, kind: k.split(":")[1] as StampKind, date }))
    .filter((s) => WORLDS.some((w) => w.id === s.w))
    .sort((a, b) => b.date.localeCompare(a.date));
  const seals = Object.keys(secrets ?? {}).sort().reverse();
  const earned = Object.keys(badges ?? {}).sort().reverse();
  const total = WORLDS.length * 3;

  return (
    <>
      <header className="page-head">
        <Ornament />
        {traveller.trim() && <span className="eyebrow">{traveller.trim()}</span>}
        <h1>{t("nav_journal")}</h1>
        <Echo text={t("nav_journal")} />
        <p>{t("journalSub")}</p>
      </header>

      <dl className="journal-ledger">
        <div><dt>{t("favourites")}</dt><dd>{saved.length}</dd></div>
        <div><dt>{t("creations")}</dt><dd>{creations.length}</dd></div>
        <div><dt>{t("stampsCount")}</dt><dd>{stampList.length}<small>/{total}</small></dd></div>
        <div><dt>{t("journalBadges")}</dt><dd>{earned.length + seals.length}</dd></div>
      </dl>

      <PalateJournal />

      <section className="section">
        <div className="journal-head">
          <h2>{t("favourites")}</h2>
          {saved.length + creations.length > 0 && <Link href="/collection" className="link">{t("journalPrint")} →</Link>}
        </div>
        {saved.length ? (
          <div className="grid">{saved.map((c) => <CocktailCard key={c.id} c={c} />)}</div>
        ) : (
          <p className="journal-empty">
            {t("journalNoSaved")} <Link href="/cocktails" className="btn ghost small">{t("journalBrowse")}</Link>
          </p>
        )}
      </section>

      <section className="section">
        <h2>{t("creations")}</h2>
        {creations.length ? (
          <div className="grid">{creations.map((c) => <CocktailCard key={c.id} c={c} />)}</div>
        ) : (
          <p className="journal-empty">
            {t("journalNoOwn")} <Link href="/atelier" className="btn ghost small">{t("nav_atelier")}</Link>
          </p>
        )}
      </section>

      <section className="section">
        <div className="journal-head">
          <h2>{t("journalMarks")}</h2>
          <Link href="/passport" className="link">{t("nav_passport")} →</Link>
        </div>
        {earned.length + stampList.length + seals.length === 0 ? (
          <p className="journal-empty">{t("journalNoMarks")}</p>
        ) : (
          <div className="journal-marks">
            {earned.map((k) => {
              const [id, year] = k.split("-");
              const s = seasonById(id);
              return s ? <SeasonBadge key={k} season={s} year={Number(year)} lang={lang} size={84} /> : null;
            })}
            {seals.slice(0, 4).map((k) => (
              <Link key={k} href="/passport#seals" className="journal-seal" aria-label={t("secretSeals")}>
                <SecretSeal week={k} world={world ?? "maison"} size={76} uid={`j${k}`} />
              </Link>
            ))}
            {stampList.slice(0, 6).map((s) => (
              <Link key={`${s.w}:${s.kind}`} href="/passport" className="journal-stamp">
                <PassportStamp world={s.w} kind={s.kind} date={s.date} lang={lang} size={92} />
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
