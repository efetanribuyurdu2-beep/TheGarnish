"use client";

import { pct } from "@/lib/units";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CATEGORY_LABEL, INGREDIENTS } from "@/core/data/ingredients";
import { usePrefs } from "@/lib/prefs";
import type { IngredientCategory } from "@/core/types";
import { Bottle } from "@/components/Bottle";
import { Echo } from "@/components/Echo";
import { nameLang } from "@/lib/ui";

const ORDER = Object.keys(CATEGORY_LABEL) as IngredientCategory[];

export default function CellarPage() {
  const { lang, pick, t, world } = usePrefs();
  const [cat, setCat] = useState<IngredientCategory | "zero" | null>(null);
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const needle = q.trim().toLocaleLowerCase();
    return INGREDIENTS.filter((i) => (!cat || (cat === "zero" ? i.zero : i.category === cat)) && (!needle || `${i.name.tr} ${i.name.en}`.toLocaleLowerCase().includes(needle)))
      // this world's highlighted ingredients first
      .sort((a, b) => Number(b.world === world) - Number(a.world === world));
  }, [cat, q, world]);

  return (
    <>
      <header className="page-head">
        <h1>{t("nav_cellar")}</h1>
        <Echo text={t("nav_cellar")} />
        <p>{t("cellarSub")}</p>
      </header>
      <div className="filters">
        <input className="input" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("search")} />
        <div className="chips">
          <button className={`chip ${!cat ? "on" : ""}`} onClick={() => setCat(null)}>{t("all")}</button>
          {ORDER.map((c) => (
            <button key={c} className={`chip ${cat === c ? "on" : ""}`} onClick={() => setCat(cat === c ? null : c)}>
              {pick(CATEGORY_LABEL[c])}
            </button>
          ))}
          <button className={`chip ${cat === "zero" ? "on" : ""}`} onClick={() => setCat(cat === "zero" ? null : "zero")}>{t("zeroShelf")}</button>
        </div>
      </div>
      <ol className="rack bottles">
        {list.map((i) => (
          <li key={i.id} className="tile">
            <Link href={`/cellar/${i.id}`}>
              <span className="tile-glass">
                <Bottle ing={i} size={86} />
              </span>
              <span className="tile-name" lang={nameLang(i.name)}>{pick(i.name)}</span>
              <span className="tile-ings">{pick(i.notes.nose)}</span>
              <span className="tile-mark">
                <span>{pick(i.origin)}</span>
                {i.abv > 0 || i.zero ? <span className="tile-abv">{pct(i.abv, lang, i.zero ? 1 : 0)}</span> : null}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
