"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { COCKTAILS } from "@/core/data/cocktails";
import { usePrefs } from "@/lib/prefs";
import { fitWord, nameLang } from "@/lib/ui";
import { shelfScene } from "@/lib/stage/scenes";
import { useScene } from "@/lib/stage/useScene";

/** Shown by the service worker when a page was never opened and there is no network. */
export function OfflinePage() {
  const { t, pick, world } = usePrefs();
  const [kept, setKept] = useState<string[]>([]);
  useEffect(() => {
    caches
      ?.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.endsWith("-pages")).map((k) => caches.open(k).then((c) => c.keys()))))
      .then((lists) => setKept([...new Set(lists.flat().map((r) => new URL(r.url).pathname))]))
      .catch(() => {});
  }, []);
  const drinks = COCKTAILS.filter((c) => kept.includes(`/cocktails/${c.id}`));
  useScene(() => shelfScene(world ?? "maison", [], () => {}), `offline-${world}`);
  return (
    <>
      <article className="drinkpage">
        <div className="detail-head">
          <h1 style={fitWord(t("offlineTitle"))}>{t("offlineTitle")}</h1>
          <p className="story">{t("offlineSub")}</p>
          <div className="detail-actions">
            <Link className="btn" href="/">{t("errorHome")}</Link>
            <Link className="btn ghost" href="/book">{t("nav_book")}</Link>
            <Link className="btn ghost" href="/atelier">{t("nav_atelier")}</Link>
          </div>
        </div>
      </article>
      {drinks.length > 0 && (
        <section className="section">
          <h2>{t("offlineKept")}</h2>
          <div className="chips left">
            {drinks.map((c) => (
              <Link key={c.id} className="chip" href={`/cocktails/${c.id}`} lang={nameLang(c.name)}>{pick(c.name)}</Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
