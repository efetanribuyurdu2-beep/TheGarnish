"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Echo } from "@/components/Echo";
import { LessonView, MW, PathMap, UstaCard, useSay } from "@/components/Mastery";
import { PassportBook } from "@/components/PassportBook";
import { cocktailById } from "@/core/data/cocktails";
import { LESSONS, ROMAN, TOTAL, pathOf } from "@/lib/mastery";
import { usePrefs } from "@/lib/prefs";
import { pathScene } from "@/lib/stage/scenes";
import { useScene } from "@/lib/stage/useScene";
import { nameLang, fitWord } from "@/lib/ui";

/**
 * Ustalık Yolu (the Mastery Path, roadmap 1.5; the passport turned into a course). The path's
 * seven stations, the next drink, six lessons of three drinks, the Usta card, and the passport of
 * the worlds kept at the end. The lessons are the same for everyone and drawn on the server; the
 * stamps are the visitor's own, so the page waits for localStorage (MINE in Shell).
 */
export default function MasteryPage() {
  const { t, pick, mastery, world } = usePrefs();
  const say = useSay();
  const path = pathOf(mastery);
  const done = path.lessons.filter((x) => x.done).length;
  const next = path.next ? cocktailById(path.next.drink) : undefined;
  const router = useRouter();
  const up = next?.id ?? null;
  useScene(() => pathScene(up, (d) => (d ? router.push(`/cocktails/${d}`) : document.getElementById("pasaport")?.scrollIntoView({ behavior: "smooth" }))), `path-${up}`);

  return (
    <>
      <article className="drinkpage path-page">
      <header className="detail-head">
        <h1 style={fitWord(say(MW.title))}>{say(MW.title)}</h1>
        <Echo text={say(MW.title)} />
        <p>{t("masterySub")}</p>
      </header>

      {next && path.next && (
        <div className="mp-next">
          <span className="eyebrow">{say(MW.next)} · {say(MW.lesson)} {ROMAN[path.next.lesson]}</span>
          <b lang={nameLang(next.name)}>{pick(next.name)}</b>
          <Link className="btn" href={`/cocktails/${next.id}?yap=1`}>
            {say(MW.make)} <span aria-hidden>→</span>
          </Link>
        </div>
      )}

      <div className="pp-stats">
        <div className="stat"><b>{path.got}/{TOTAL}</b><small>{say(MW.stamps)}</small></div>
        <div className="stat"><b>{done}/{LESSONS.length}</b><small>{say(MW.lessons)}</small></div>
      </div>
      </article>

      <section className="section mp-road">
        <PathMap lessons={path.lessons} master={path.master} />
        <p className="mp-how">{say(MW.how)}</p>
      </section>

      {path.lessons.map((x) => (
        <LessonView key={x.lesson.root} x={x} mastery={mastery} world={world ?? "maison"} />
      ))}

      <UstaCard mastery={mastery} />

      <section className="section mp-passport" id="pasaport">
        <h2>{t("passportTitle")}</h2>
        <p className="mp-how">{t("passportKept")}</p>
        <PassportBook />
      </section>
    </>
  );
}
