"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ROOTS } from "@/core/data/cocktails";
import { worldById } from "@/core/data/worlds";
import type { Cocktail, L, Root } from "@/core/types";
import { Echo } from "@/components/Echo";
import { GlassArt } from "@/components/GlassArt";
import { analyse } from "@/core/balance";
import { allCocktails } from "@/lib/catalog";
import { LESSONS, ROMAN } from "@/lib/mastery";
import { usePrefs } from "@/lib/prefs";
import { DRINK } from "@/lib/stage/assets";
import { trayScene } from "@/lib/stage/scenes";
import { useScene } from "@/lib/stage/useScene";
import { nameLang, fitWord } from "@/lib/ui";

const l = (tr: string, en: string): L => ({ tr, en });
const T = {
  see: l("Ailenin {n} içkisi", "The family's {n} drinks"),
  lesson: l("Bu ailenin dersi", "This family's lesson"),
  line: l("{n} torun", "{n} descendants"),
  one: l("1 torun", "1 descendant"),
  alone: l("Kendi yolunu çizenler", "On their own"),
  aloneSub: l("Bu aileden, ama bizde başka bir içkiden türemeyen ve henüz torunu olmayanlar.", "Of this family, but here they descend from no other drink and have no descendants yet."),
  from: l("Atası: {n}", "From: {n}"),
  moved: l("{n} kolu", "{n} branch"),
};
/** who stands on the bar for a family: its founder and two of its best-known children */
const KIN: Record<Root, string[]> = {
  oldfashioned: ["old-fashioned", "sazerac", "mint-julep"],
  martini: ["martini", "negroni", "manhattan"],
  daiquiri: ["daiquiri", "whiskey-sour", "zombie"],
  sidecar: ["sidecar", "margarita", "cosmopolitan"],
  highball: ["americano", "mojito", "aperol-spritz"],
  flip: ["espresso-martini", "white-russian", "irish-coffee"],
};
/** the family's name alone: "Martini Ailesi", "The Martini Family" → "Martini" */
const short = (s: string) => s.replace(/ Aile(si)?$/, "").replace(/^The /, "").replace(/ Family$/, "");
const isRoot = (s: string): s is Root => ROOTS.some((r) => r.id === s);

/**
 * The family tree of cocktails (/lineage): one family at a time. Its founder and two of its children stand on the bar;
 * under them every founder with its descendants on a shelf of their own.
 */
export default function LineagePage() {
  const { world, creations, pick, t, lang } = usePrefs();
  const router = useRouter();
  const w = world ?? "maison";
  const [id, setId] = useState<Root>("oldfashioned");
  useEffect(() => {
    // a drink's page opens its own family: /lineage#martini
    const read = () => isRoot(location.hash.slice(1)) && setId(location.hash.slice(1) as Root);
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  const choose = (r: Root) => {
    setId(r);
    history.replaceState(history.state, "", `#${r}`);
  };

  const n = ROOTS.findIndex((r) => r.id === id);
  const family = ROOTS[n];
  const lesson = LESSONS.find((x) => x.root === id)!;
  useScene(() => trayScene(w, KIN[id], (d) => router.push(`/cocktails/${d}`)), `${w}|${id}`);

  const all = allCocktails(world, creations);
  const by = new Map(all.map((c) => [c.id, c]));
  const ours = all.filter((c) => c.root === id);
  const childrenOf = (c: Cocktail) => all.filter((x) => x.parent === c.id);
  /** everyone after a drink, its children first, then theirs; a child gone to another family is named, its own children are not */
  const line = (c: Cocktail) => {
    const out: Cocktail[] = [];
    const seen = new Set([c.id]);
    for (let row = [c]; row.length; ) {
      row = row.flatMap((x) => (x === c || x.root === id ? childrenOf(x) : [])).filter((x) => !seen.has(x.id) && seen.add(x.id));
      out.push(...row);
    }
    return out;
  };
  const founders = ours
    .filter((c) => !c.parent || by.get(c.parent)?.root !== id)
    .map((c) => ({ c, kin: line(c) }))
    .sort((a, b) => Number(b.c.id === family.anchor) - Number(a.c.id === family.anchor) || b.kin.length - a.kin.length);
  const houses = founders.filter((f) => f.kin.length);
  const alone = founders.filter((f) => !f.kin.length).map((f) => f.c);
  const fill = (s: L, x: string | number) => pick(s).replace("{n}", String(x));

  const tile = (c: Cocktail, founder?: Cocktail) => {
    const p = c.parent ? by.get(c.parent) : undefined;
    const other = c.root !== id ? ROOTS.find((r) => r.id === c.root) : undefined;
    const a = DRINK[c.id] ? null : analyse(c.parts, c.method);
    return (
      <li key={c.id} className="tile">
        <Link href={`/cocktails/${c.id}`}>
          <span className="tile-glass">
            <GlassArt id={c.id} glass={c.glass} color={a?.color ?? "transparent"} opaque={a?.opaque} ice={c.ice} method={c.method} garnish={c.garnish} size={96} animate={false} />
          </span>
          <span className="tile-name" lang={nameLang(c.name)}>{pick(c.name)}</span>
          {founder && p && p.id !== founder.id && <span className="tile-ings lin-from">{fill(T.from, pick(p.name))}</span>}
          {other ? (
            <span className="tile-mark">{fill(T.moved, short(pick(other.name)))}</span>
          ) : c.author ? (
            <span className="tile-mark">{t("signature")}</span>
          ) : c.world !== "all" ? (
            <span className="tile-mark" lang="en">{pick(worldById(c.world).name)}</span>
          ) : null}
        </Link>
      </li>
    );
  };

  return (
    <>
      <article className="drinkpage lin-page">
        <header className="detail-head">
          <h1 style={fitWord(t("nav_lineage"))}>{t("nav_lineage")}</h1>
          <Echo text={t("nav_lineage")} />
          <p>{t("lineageSub")}</p>
        </header>
        <div className="big-picks" role="group" aria-label={t("family")}>
          {ROOTS.map((r) => (
            <button key={r.id} type="button" aria-pressed={r.id === id} lang="en" onClick={() => choose(r.id)}>
              {short(pick(r.name))}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <p className="lin-formula">{pick(family.formula)}</p>
          <p>{pick(lesson.text)}</p>
          <div className="row-gap">
            <a className="btn" href="#soy" onClick={(e) => (e.preventDefault(), document.getElementById("soy")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }))}>
              {fill(T.see, ours.length)} ↓
            </a>
            <Link className="btn ghost" href="/ustalik">
              {pick(T.lesson)} · {ROMAN[n]}
            </Link>
          </div>
        </div>
      </article>

      <section className="section lin-kin" id="soy">
        {houses.map(({ c, kin }) => (
          <div key={c.id} className="vt-section">
            <h2 lang={nameLang(c.name)}>
              {pick(c.name)} <small lang={lang}>{kin.length === 1 ? pick(T.one) : fill(T.line, kin.length)}</small>
            </h2>
            <ul className="rack">{[c, ...kin].map((x) => tile(x, x === c ? undefined : c))}</ul>
          </div>
        ))}
        {alone.length > 0 && (
          <div className="vt-section">
            <h2>{pick(T.alone)}</h2>
            <p className="vt-sub">{pick(T.aloneSub)}</p>
            <ul className="rack">{alone.map((c) => tile(c))}</ul>
          </div>
        )}
      </section>
    </>
  );
}
