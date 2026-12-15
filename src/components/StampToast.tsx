"use client";

import Link from "next/link";
import { useEffect } from "react";
import { worldById } from "@/core/data/worlds";
import { usePrefs } from "@/lib/prefs";
import { PassportStamp } from "@/components/PassportStamp";
import { SecretSeal } from "@/components/SecretSeal";
import { ingredientById } from "@/core/data/ingredients";
import { seasonById } from "@/lib/seasons";
import { SeasonBadge } from "@/components/Season";
import { MW, useSay } from "@/components/Mastery";
import { MasteryStamp } from "@/components/MasteryStamp";
import { LESSONS, ROMAN } from "@/lib/mastery";
import { cocktailById } from "@/core/data/cocktails";

/** "Your passport has been stamped": a stamp slams down in the corner for a few seconds. */
export function StampToast() {
  const { fresh, clearFresh, t, pick, lang, stamps, freshSecret, secrets, world, freshBadge, freshMastery, mastery } = usePrefs();
  const say = useSay();

  useEffect(() => {
    if (!fresh && !freshSecret && !freshBadge && !freshMastery) return;
    const timer = setTimeout(clearFresh, freshMastery?.lessonDone ? 6000 : 4200);
    return () => clearTimeout(timer);
  }, [fresh, freshSecret, freshBadge, freshMastery, clearFresh]);

  // a Mastery Path stamp (1.5): the drink, its lesson, and whether the lesson or the path is done
  if (freshMastery) {
    const m = freshMastery;
    const lesson = LESSONS[m.lesson];
    const drink = cocktailById(m.drink);
    return (
      <Link href={m.master ? "/ustalik#usta" : `/ustalik#ders-${m.lesson + 1}`} className={`stamp-toast mp-toast ${m.master ? "master" : ""}`} onClick={clearFresh} key={`m:${m.drink}`}>
        <span className="stamp-toast-art">
          <MasteryStamp world={world ?? "maison"} root={lesson.root} lesson={m.lesson} day={mastery[m.drink]} lang={lang} size={78} uid="toastm" />
        </span>
        <span>
          <b>{m.master ? say(MW.toastMaster) : m.lessonDone ? say(MW.toastLesson, { title: pick(lesson.title) }) : say(MW.toastStamp)}</b>
          <small>
            {drink ? pick(drink.name) : ""} · {say(MW.lesson)} {ROMAN[m.lesson]} · {m.got}/3
          </small>
        </span>
      </Link>
    );
  }

  const badgeSeason = freshBadge ? seasonById(freshBadge.split("-")[0]) : undefined;
  if (freshBadge && badgeSeason) {
    const year = Number(freshBadge.split("-")[1]);
    return (
      <Link href="/season" className="stamp-toast" onClick={clearFresh} key={freshBadge}>
        <span className="stamp-toast-art">
          <SeasonBadge season={badgeSeason} year={year} lang={lang} size={78} ink="#9a7424" />
        </span>
        <span>
          <b>{t("seasonBadgeToast")}</b>
          <small>
            {pick(badgeSeason.name)} · {year}
          </small>
        </span>
      </Link>
    );
  }

  if (freshSecret) {
    const ing = ingredientById(secrets[freshSecret]?.ing ?? "");
    return (
      <Link href="/ustalik#seals" className="stamp-toast" onClick={clearFresh} key={freshSecret}>
        <span className="stamp-toast-art">
          <SecretSeal week={freshSecret} world={world ?? "maison"} size={78} uid="toast" />
        </span>
        <span>
          <b>{t("secretSealed")}</b>
          <small>{freshSecret.replace("-W", " · ")}{ing ? ` · ${pick(ing.name)}` : ""}</small>
        </span>
      </Link>
    );
  }

  if (!fresh) return null;
  return (
    <Link href="/ustalik#pasaport" className="stamp-toast" onClick={clearFresh} key={`${fresh.world}:${fresh.kind}`}>
      <span className="stamp-toast-art">
        <PassportStamp world={fresh.world} kind={fresh.kind} date={stamps[`${fresh.world}:${fresh.kind}`]} lang={lang} size={78} />
      </span>
      <span>
        <b>{t("stampEarned")}</b>
        <small>
          {pick(worldById(fresh.world).name)} · {t(`stamp_${fresh.kind}`)}
        </small>
      </span>
    </Link>
  );
}
