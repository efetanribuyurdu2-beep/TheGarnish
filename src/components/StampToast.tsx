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

/** "Your passport has been stamped": a stamp slams down in the corner for a few seconds. */
export function StampToast() {
  const { fresh, clearFresh, t, pick, lang, stamps, freshSecret, secrets, world, freshBadge } = usePrefs();

  useEffect(() => {
    if (!fresh && !freshSecret && !freshBadge) return;
    const timer = setTimeout(clearFresh, 4200);
    return () => clearTimeout(timer);
  }, [fresh, freshSecret, freshBadge, clearFresh]);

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
      <Link href="/passport#seals" className="stamp-toast" onClick={clearFresh} key={freshSecret}>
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
    <Link href="/passport" className="stamp-toast" onClick={clearFresh} key={`${fresh.world}:${fresh.kind}`}>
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
