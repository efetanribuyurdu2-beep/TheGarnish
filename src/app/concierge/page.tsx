"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MOODS } from "@/core/data/cocktails";
import { analyse } from "@/core/balance";
import { allCocktails } from "@/lib/catalog";
import { usePrefs } from "@/lib/prefs";
import type { Flavor, Mood } from "@/core/types";
import { homeScene, shelfScene } from "@/lib/stage/scenes";
import { useScene } from "@/lib/stage/useScene";
import { nameLang, fitWord } from "@/lib/ui";

const FLAVORS: Flavor[] = ["fresh", "sweet", "sour", "bitter", "strong", "aromatic"];

export default function ConciergePage() {
  const { world, creations, pick, t } = usePrefs();
  const [mood, setMood] = useState<Mood | null>(null);
  const [likes, setLikes] = useState<Flavor[]>([]);
  const [shown, setShown] = useState(false);
  const router = useRouter();

  const results = allCocktails(world, creations)
    .map((c) => {
      const p = analyse(c.parts, c.method).profile;
      let score = 0;
      if (mood && c.moods.includes(mood)) score += 6;
      for (const f of likes) score += p[f];
      if (c.world === world) score += 1.5;
      return { c, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const go = (id: string) => router.push(`/cocktails/${id}`);
  const three = results.map((r) => r.c);
  // the bar's tools wait on it; the three glasses take their place once we know
  useScene(() => (!shown ? shelfScene(world ?? "maison", [], go) : { ...homeScene(world ?? "maison", three, go), at: "drink", look: (wide) => (wide ? [0.72, 0.82, 1, 1] : [0.5, 0.485, 0.94, 1]) }), `${world}|${shown}|${shown ? three.map((c) => c.id).join() : ""}`);
  const serve = () => {
    setShown(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <article className="drinkpage concierge">
      <header className="detail-head">
        <h1 lang="en" style={fitWord(t("nav_concierge"))}>{t("nav_concierge")}</h1>
        <p>{t("conciergeSub")}</p>
      </header>
      {shown ? (
        <section aria-live="polite">
          <h2>{t("recommendations")}</h2>
          <ol className="cg-list">
            {results.map(({ c }) => (
              <li key={c.id}>
                <Link href={`/cocktails/${c.id}`}>
                  <b lang={nameLang(c.name)}>{pick(c.name)}</b>
                  <span>{pick(c.story)}</span>
                </Link>
              </li>
            ))}
          </ol>
          <button className="btn ghost" onClick={() => setShown(false)}>
            {t("falAgain")}
          </button>
        </section>
      ) : (
        <>
          <h2>{t("setting")}</h2>
          <div className="big-picks" role="group" aria-label={t("setting")}>
            {MOODS.map((m) => (
              <button key={m.id} aria-pressed={mood === m.id} onClick={() => setMood(mood === m.id ? null : m.id)}>
                {pick(m.name)}
              </button>
            ))}
          </div>
          <h2>{t("palateQ")}</h2>
          <div className="big-picks" role="group" aria-label={t("palateQ")}>
            {FLAVORS.map((f) => (
              <button key={f} aria-pressed={likes.includes(f)} onClick={() => setLikes(likes.includes(f) ? likes.filter((x) => x !== f) : [...likes, f])}>
                {t(`f_${f}` as const)}
              </button>
            ))}
          </div>
          <button className="btn" disabled={!mood && !likes.length} onClick={serve}>
            {t("pour")}
          </button>
        </>
      )}
    </article>
  );
}
