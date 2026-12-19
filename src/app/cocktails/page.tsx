"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CocktailCard } from "@/components/CocktailCard";
import { MOODS, ROOTS } from "@/core/data/cocktails";
import { WORLDS } from "@/core/data/worlds";
import { allCocktails, isClassic, isShot } from "@/lib/catalog";
import { usePrefs } from "@/lib/prefs";
import { countSearch } from "@/lib/count";
import { searchCocktails, searchIngredients } from "@/lib/search";
import type { Mood, Root, WorldId } from "@/core/types";
import { nameLang } from "@/lib/ui";
import { Ornament } from "@/components/Ornament";
import { isZeroCocktail } from "@/core/zero";
import { Echo } from "@/components/Echo";
import { WorldMenu } from "@/components/WorldMenu";

/**
 * Tarifler: the world's printed menu first, then (#all) every recipe of every
 * world with search and filters (roadmap 0.5). The search box stays at the top in
 * both views, so typing on the menu opens the list without losing the keyboard;
 * `?q=` (from the Garnish menu's search) opens the list with that query.
 */
export default function CocktailsPage() {
  const { world, creations, pick, t, zero, set } = usePrefs();
  const params = useSearchParams();
  const asked = params.get("q") ?? "";
  const [q, setQ] = useState(asked);
  // "all", "classics" or one world's signatures
  const [scope, setScope] = useState<"all" | "classics" | "shots" | WorldId>("all");
  const [root, setRoot] = useState<Root | null>(null);
  const [mood, setMood] = useState<Mood | null>(null);
  // the world's menu comes first; "#all" (or a query) opens the full list
  const [view, setView] = useState<"menu" | "all">(asked ? "all" : "menu");
  useEffect(() => {
    const sync = () => {
      const all = window.location.hash === "#all" || new URLSearchParams(window.location.search).has("q");
      setView(all ? "all" : "menu");
      if (!all) setQ("");
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  // the query rides in the address, so coming back from a drink finds the same list. Written once
  // typing pauses, and never read back: the address feeds `asked`, and an older value arriving
  // while the visitor types on would eat a letter.
  const written = useRef(asked);
  useEffect(() => {
    if (view !== "all") return;
    const id = setTimeout(() => {
      const s = q.trim();
      const url = `${window.location.pathname}${s ? `?q=${encodeURIComponent(s)}` : ""}#all`;
      if (url === window.location.pathname + window.location.search + window.location.hash) return;
      written.current = s;
      window.history.replaceState(null, "", url);
    }, 400);
    return () => clearTimeout(id);
  }, [q, view]);
  // a new search from the Garnish menu while this page is open
  useEffect(() => {
    if (!asked || asked === written.current) return;
    written.current = asked;
    setQ(asked);
    setView("all");
  }, [asked]);

  const show = (v: "menu" | "all") => {
    window.history.pushState(null, "", v === "all" ? "#all" : window.location.pathname);
    setView(v);
    if (v === "menu") setQ("");
    window.scrollTo({ top: 0 });
  };
  const type = (v: string) => {
    setQ(v);
    if (view === "menu" && v.trim()) show("all");
  };

  const everything = useMemo(() => allCocktails(world, creations), [world, creations]);
  const list = useMemo(() => {
    const kept = everything.filter((c) => {
      if (scope === "classics" && (!isClassic(c) || isShot(c))) return false;
      if (scope === "shots" && !isShot(c)) return false;
      if (scope !== "all" && scope !== "classics" && scope !== "shots" && (c.world !== scope || c.author)) return false;
      if (root && c.root !== root) return false;
      if (mood && !c.moods.includes(mood)) return false;
      return true;
    });
    const found = searchCocktails(kept, q);
    // with 0% on, drinks that are alcohol-free as they are come first (a stable sort keeps the rest in order)
    return zero ? [...found].sort((a, b) => Number(isZeroCocktail(b)) - Number(isZeroCocktail(a))) : found;
  }, [everything, q, scope, root, mood, zero]);
  const bottles = useMemo(() => searchIngredients(q, 6), [q]);
  // a search is counted once typing stops, with the drinks it finds in every world (filters aside):
  // a search that finds nothing tells what the next recipes should be
  const anywhere = useMemo(() => (q.trim() ? searchCocktails(everything, q).length : 0), [everything, q]);
  useEffect(() => {
    if (view === "all") countSearch("list", q, anywhere);
  }, [view, q, anywhere]);
  // this world first among the world chips
  const worlds = useMemo(() => [...WORLDS].sort((a, b) => Number(b.id === world) - Number(a.id === world)), [world]);

  return (
    <>
      <form className={`find ${view === "all" ? "in-list" : ""}`} role="search" onSubmit={(e) => e.preventDefault()}>
        {view === "all" && (
          <button type="button" className="link find-back" onClick={() => show("menu")}>
            ← {t("backToMenu")}
          </button>
        )}
        <label className="find-field">
          <svg className="find-glyph" viewBox="0 0 24 24" width="18" height="18" aria-hidden>
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M15.4 15.4 21 21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input className="input" type="search" enterKeyHint="search" placeholder={t("searchAll")} value={q} onChange={(e) => type(e.target.value)} aria-label={t("searchLabel")} />
        </label>
      </form>

      {view === "menu" ? (
        <WorldMenu list={everything} onShowAll={() => show("all")} />
      ) : (
        <>
          <header className="page-head">
            <Ornament />
            <h1>{t("nav_cocktails")}</h1>
            <Echo text={t("nav_cocktails")} />
            <p>{t("cocktailsSub")}</p>
          </header>
          <div className="filters">
            <div className="chips">
              <button className={`chip ${scope === "all" ? "on" : ""}`} onClick={() => setScope("all")}>{t("all")}</button>
              <button className={`chip ${scope === "classics" ? "on" : ""}`} onClick={() => setScope("classics")}>{t("classics")}</button>
              <button className={`chip ${scope === "shots" ? "on" : ""}`} onClick={() => setScope("shots")}>{t("shots")}</button>
              <button className={`chip ${zero ? "on" : ""}`} onClick={() => set({ zero: !zero })} aria-pressed={zero}>0% · {t("zeroMode")}</button>
            </div>
            {zero && <p className="zero-banner">{t("zeroModeOn")}</p>}
            <div className="chips world-chips" role="group" aria-label={t("byWorld")}>
              {worlds.map((o) => (
                <button key={o.id} className={`chip ${scope === o.id ? "on" : ""}`} onClick={() => setScope(scope === o.id ? "all" : o.id)} aria-pressed={scope === o.id} title={pick(o.collection)}>
                  <i className="wc-dot" style={{ background: `linear-gradient(135deg, ${o.swatch[0]} 50%, ${o.swatch[1]} 50%)` }} aria-hidden />
                  <span lang="en">{o.name.en}</span>
                </button>
              ))}
            </div>
            <div className="chips">
              {ROOTS.map((r) => (
                <button key={r.id} className={`chip ${root === r.id ? "on" : ""}`} onClick={() => setRoot(root === r.id ? null : r.id)}>
                  {pick(r.name)}
                </button>
              ))}
            </div>
            <div className="chips">
              {MOODS.map((m) => (
                <button key={m.id} className={`chip ${mood === m.id ? "on" : ""}`} onClick={() => setMood(mood === m.id ? null : m.id)}>
                  {m.icon} {pick(m.name)}
                </button>
              ))}
            </div>
          </div>
          {bottles.length > 0 && (
            <p className="find-bottles">
              <span className="eyebrow">{t("inCellar")}</span>
              {bottles.map((i) => (
                <Link key={i.id} href={`/cellar/${i.id}`} className="chip" lang={nameLang(i.name)}>
                  {pick(i.name)}
                </Link>
              ))}
            </p>
          )}
          <p className="find-count muted" aria-live="polite">
            {list.length === 1 ? t("recipeOne") : t("recipesN", { n: list.length })}
          </p>
          {list.length ? (
            <div className="grid">
              {list.map((c) => (
                <CocktailCard key={c.id} c={c} />
              ))}
            </div>
          ) : (
            <p className="muted find-none">{t("searchNone")}</p>
          )}
        </>
      )}
    </>
  );
}
