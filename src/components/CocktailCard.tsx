"use client";

import Link from "next/link";
import { analyse } from "@/core/balance";
import { usePrefs } from "@/lib/prefs";
import { isZeroCocktail, pour } from "@/core/zero";
import type { Cocktail } from "@/core/types";
import { ingredientById } from "@/core/data/ingredients";
import { GlassArt } from "@/components/GlassArt";
import { nameLang } from "@/lib/ui";
import { inUnit } from "@/lib/units";
import { seasonById } from "@/lib/seasons";
import { worldById } from "@/core/data/worlds";
import { layersOf } from "@/core/layers";

/** `note` sits inside the card's link; `action` under it, outside (a button must not be inside a link). */
export function CocktailCard({ c: original, note, action }: { c: Cocktail; note?: React.ReactNode; action?: React.ReactNode }) {
  const { pick, favourites, toggleFav, t, zero, world, unit, lang } = usePrefs();
  const native = isZeroCocktail(original);
  const { c, swapped } = pour(original, zero);
  const a = analyse(c.parts, c.method);
  const fav = favourites.includes(c.id);
  return (
    <article className={`card cocktail-card ${c.world !== "all" ? "signature" : ""}`}>
      <button className={`fav ${fav ? "on" : ""}`} onClick={() => toggleFav(c.id)} aria-pressed={fav} aria-label={fav ? t("saved") : t("save")}>
        {fav ? "♥" : "♡"}
      </button>
      <Link href={`/cocktails/${c.id}`} className="card-link">
        <div className="card-glass">
          <GlassArt id={c.id} glass={c.glass} color={a.color} opaque={a.opaque} ice={c.ice} method={c.method} garnish={c.garnish} layers={layersOf(c)} size={84} animate={false} />
        </div>
        {c.world !== "all" &&
          (c.author ? (
            <span className="badge">{t("creations")}</span>
          ) : c.world === world ? (
            <span className="badge">{t("signature")}</span>
          ) : (
            // a guest signature: every recipe is open in every world (0.5), the badge says where it comes from
            <span className="badge guest">
              {t("signature")} · <span lang="en">{worldById(c.world).name.en}</span>
            </span>
          ))}
        {c.season && <span className="badge season">{pick(seasonById(c.season)!.name)}</span>}
        {(native || swapped) && <span className="badge zero" title={native ? t("zeroNative") : t("zeroVersion")}>0%</span>}
        <h3 lang={nameLang(c.name)}>{pick(c.name)}</h3>
        <p className="card-ings">
          {c.parts
            .filter((p) => p.ml > 0 && p.ml >= 5)
            .map((p) => {
              const ing = ingredientById(p.id);
              return ing ? pick(ing.name) : p.id;
            })
            .join(" · ")}
        </p>
        <p className="card-meta">
          {(a.abv * 100).toFixed(0)}% · {inUnit(Math.round(a.finalVolume), unit, lang)}
        </p>
        {note}
      </Link>
      {action}
    </article>
  );
}

export { formatAmount } from "@/lib/ui";
