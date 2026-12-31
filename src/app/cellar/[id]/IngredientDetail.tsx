"use client";

import { pct } from "@/lib/units";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CocktailCard } from "@/components/CocktailCard";
import { FlavorRadar } from "@/components/FlavorRadar";
import { Lost } from "@/components/Lost";
import { bottleScene } from "@/lib/stage/scenes";
import { useScene } from "@/lib/stage/useScene";
import { CATEGORY_LABEL, ingredientById } from "@/core/data/ingredients";
import { allCocktails } from "@/lib/catalog";
import { usePrefs } from "@/lib/prefs";
import { nameLang, fitWord } from "@/lib/ui";

export function IngredientDetail({ id }: { id: string }) {
  const { lang, pick, t, world, creations } = usePrefs();
  const ing = ingredientById(id);
  const router = useRouter();
  const w = world ?? "maison";
  // two drinks made with it stand behind the bottle
  const near = ing ? allCocktails(world, creations).filter((c) => !c.author && c.parts.some((p) => p.id === id && p.ml >= 10)).slice(0, 2) : [];
  useScene(() => (ing ? bottleScene(id, near, w, (d) => router.push(`/cocktails/${d}`)) : null), `${id}|${w}|${near.map((c) => c.id).join()}`);
  if (!ing) return <Lost />;
  const used = allCocktails(world, creations).filter((c) => c.parts.some((p) => p.id === ing.id));

  return (
    <>
      <article className="drinkpage">
        <div className="detail-head">
          <span className="eyebrow">{pick(CATEGORY_LABEL[ing.category])}</span>
          <h1 lang={nameLang(ing.name)} style={fitWord(pick(ing.name))}>{pick(ing.name)}</h1>
          <p className="story">{pick(ing.story)}</p>
          <div className="tasting">
            <div><span className="eyebrow">{t("nose")}</span>{pick(ing.notes.nose)}</div>
            <div><span className="eyebrow">{t("palate")}</span>{pick(ing.notes.palate)}</div>
            <div><span className="eyebrow">{t("finish")}</span>{pick(ing.notes.finish)}</div>
          </div>
          <dl className="facts">
            <div><dt>{t("origin")}</dt><dd>{pick(ing.origin)}</dd></div>
            <div><dt>{t("abv")}</dt><dd>{pct(ing.abv, lang)}</dd></div>
          </dl>
          {ing.choose && (
            <p className="choose">
              <span className="eyebrow">{t("choose")}</span>
              {pick(ing.choose)}
            </p>
          )}
          {ing.swaps && ing.swaps.length > 0 && (
            <p>
              <span className="eyebrow">{t("swaps")}</span>
              {ing.swaps.map((s, i) => {
                const o = ingredientById(s);
                return o ? (
                  <span key={s}>
                    {i > 0 && " · "}
                    <Link href={`/cellar/${o.id}`} lang={nameLang(o.name)}>{pick(o.name)}</Link>
                  </span>
                ) : null;
              })}
            </p>
          )}
          <FlavorRadar profile={ing.profile} size={260} />
        </div>
      </article>
      {used.length > 0 && (
        <section className="section">
          <h2>{t("usedIn")}</h2>
          <div className="grid">
            {used.map((c) => (
              <CocktailCard key={c.id} c={c} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
