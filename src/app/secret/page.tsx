"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { CocktailCard } from "@/components/CocktailCard";
import { Echo } from "@/components/Echo";
import { SecretSeal } from "@/components/SecretSeal";
import { CATEGORY_LABEL, ingredientById } from "@/core/data/ingredients";
import { worldById } from "@/core/data/worlds";
import { usePrefs } from "@/lib/prefs";
import { playDoorChime } from "@/lib/sfx";
import { cluesFor, cocktailsWith, daysLeft, secretFor, weekId } from "@/lib/secret";
import { bottleScene, secretScene } from "@/lib/stage/scenes";
import { useScene } from "@/lib/stage/useScene";
import { useToday } from "@/lib/useToday";
import { nameLang, fitWord } from "@/lib/ui";

const OPENED = "garnish:secret-open";

export default function SecretPage() {
  const { t, pick, world, secrets, sfx } = usePrefs();
  const router = useRouter();
  const uid = useId().replace(/:/g, "");
  const today = useToday();
  const week = weekId(today);
  const ing = secretFor(week);
  const w = worldById(world ?? "maison");
  const sealed = secrets?.[week];
  const [open, setOpen] = useState(false);
  const [breaking, setBreaking] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(OPENED) === week || sealed) setOpen(true);
    } catch {
      /* private mode: the bottle simply starts wrapped */
    }
  }, [week, sealed]);

  const breakSeal = () => {
    if (breaking || open) return;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // the button is under the clues: up to the bottle, where it happens
    window.scrollTo({ top: 0, behavior: still ? "instant" : "smooth" });
    setBreaking(true);
    if (sfx) playDoorChime();
    try {
      localStorage.setItem(OPENED, week);
    } catch {
      /* ignore */
    }
    setTimeout(() => setOpen(true), still ? 0 : 900);
  };

  const drinks = cocktailsWith(ing.id).sort((a, b) => Number(b.world === world) - Number(a.world === world));
  const days = daysLeft(today);
  useScene(() => (open ? bottleScene(ing.id, drinks.slice(0, 2), w.id, (d) => router.push(`/cocktails/${d}`)) : secretScene(w.id, breaking, breakSeal)), `${w.id}|${ing.id}|${open}|${breaking}`);
  const past = Object.entries(secrets ?? {}).filter(([k]) => k !== week).sort().reverse();

  return (
    <>
      <article className="drinkpage secret-page">
        <header className="detail-head">
          <span className="eyebrow secret-week">
            {open ? t("secretTitle") : week.replace("-W", " · ")} · {t(days === 1 ? "secretLastDay" : "secretDays", { n: days })}
          </span>
          {open ? (
            <>
              <h1 lang={nameLang(ing.name)} style={fitWord(pick(ing.name))}>{pick(ing.name)}</h1>
              <p className="muted">{pick(CATEGORY_LABEL[ing.category])} · {pick(ing.origin)}</p>
              <p className="story">{pick(ing.story)}</p>
            </>
          ) : (
            <>
              <h1>{t("secretTitle")}</h1>
              <Echo text={t("secretTitle")} />
              <p>{t("secretSub")}</p>
            </>
          )}
        </header>

        {!open ? (
          <>
            <h2>{t("secretClues")}</h2>
            <ol className="steps">
              {cluesFor(ing).map((c, i) => (
                <li key={i}>{pick(c)}</li>
              ))}
            </ol>
            <div className="detail-actions">
              <button type="button" className="btn" onClick={breakSeal} disabled={breaking}>{t("secretBreak")}</button>
            </div>
          </>
        ) : (
          <>
            <dl className="facts">
              <div><dt>{t("nose")}</dt><dd>{pick(ing.notes.nose)}</dd></div>
              <div><dt>{t("palate")}</dt><dd>{pick(ing.notes.palate)}</dd></div>
              <div><dt>{t("finish")}</dt><dd>{pick(ing.notes.finish)}</dd></div>
            </dl>
            <Link className="link" href={`/cellar/${ing.id}`}>{t("nav_cellar")} →</Link>
            <div className={`secret-challenge ${sealed ? "done" : ""}`}>
              <SecretSeal week={week} world={w.id} size={96} uid={`c${uid}`} />
              <div>
                <h2>{t("secretChallenge")}</h2>
                {sealed ? (
                  <p>{t("secretDone")}</p>
                ) : (
                  <>
                    <p>{t("secretTask", { name: pick(ing.name), bar: pick(w.bar) })}</p>
                    <Link className="btn" href="/atelier?secret=1">{t("secretGo")} →</Link>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </article>

      {open && drinks.length > 0 && (
        <section className="section">
          <h2>{t("secretDrinks")}</h2>
          <div className="grid">{drinks.map((c) => <CocktailCard key={c.id} c={c} />)}</div>
        </section>
      )}

      {past.length > 0 && (
        <section className="section">
          <h2>{t("secretPast")}</h2>
          <div className="secret-past">
            {past.map(([k, v]) => {
              const i = ingredientById(v.ing) ?? secretFor(k);
              return (
                <Link key={k} href={`/cellar/${i.id}`} className="secret-past-item">
                  <SecretSeal week={k} world={w.id} size={64} uid={`p${k}${uid}`} />
                  <span>
                    <b lang={nameLang(i.name)}>{pick(i.name)}</b>
                    <small className="muted">{k.replace("-W", " · ")}</small>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
