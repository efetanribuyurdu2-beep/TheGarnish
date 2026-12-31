"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { formatAmount } from "@/components/CocktailCard";
import { FlavorRadar } from "@/components/FlavorRadar";
import { GARNISHES, ROOTS } from "@/core/data/cocktails";
import { ingredientById } from "@/core/data/ingredients";
import { worldById } from "@/core/data/worlds";
import { analyse } from "@/core/balance";
import { allCocktails, childrenOf, findCocktail } from "@/lib/catalog";
import { usePrefs } from "@/lib/prefs";
import { count } from "@/lib/count";
import { GLASS_LABEL, HOT_ICE, ICE_LABEL, isHot, nameLang, stepsFor, fitWord } from "@/lib/ui";
import { isZeroCocktail, pour } from "@/core/zero";
import { SharePanel } from "@/components/SharePanel";
import { GuidedMaking } from "@/components/GuidedMaking";
import { Reading, READ, Variations } from "@/components/BookLeaf";
import type { BookPage } from "@/lib/bookPage";
import { DrinkJournalLine, JW, JournalSheet, PenIcon } from "@/components/Journal";
import { MasteryLine } from "@/components/Mastery";
import type { Cocktail, L } from "@/core/types";
import { explain, ROLE_LABEL } from "@/lib/why";
import { GLASS_WHY } from "@/lib/glassWhy";
import { seasonById } from "@/lib/seasons";
import { Servings, UnitSwitch } from "@/components/UnitSwitch";
import { addToList } from "@/lib/bar";
import { inUnit, pct } from "@/lib/units";
import { BOTTLE, bottleUrl } from "@/lib/stage/assets";
import { drinkScene } from "@/lib/stage/scenes";
import { DRINK } from "@/lib/stage/assets";
import { mixOf } from "@/lib/stage/bench";
import { useBench } from "@/lib/stage/useBench";
import { useScene } from "@/lib/stage/useScene";

/** `book`: the Cocktail Book's page on this drink, sent only with the drinks that have one. `shared`: a recipe that arrived by link (see /r/[code]); `initialZero`: the version it was shared in. */
export function CocktailDetail({ id, shared, initialZero, book }: { id: string; shared?: Cocktail; initialZero?: boolean; book?: BookPage }) {
  const { pick, t, lang, creations, favourites, toggleFav, world, zero, unit } = usePrefs();
  const [servings, setServings] = useState(1);
  const [choice, setChoice] = useState<boolean | null>(initialZero ?? null);
  const [sharing, setSharing] = useState(false);
  const closeShare = useCallback(() => setSharing(false), []);
  const [making, setMaking] = useState(false);
  const closeMaking = useCallback(() => setMaking(false), []);
  const [reading, setReading] = useState(false);
  const closeReading = useCallback(() => setReading(false), []);
  const [writing, setWriting] = useState(false);
  const closeWriting = useCallback(() => setWriting(false), []);
  // ?yap=1 (from the Mastery Path's lessons) opens the guide at once; the address loses it
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("yap") !== "1") return;
    url.searchParams.delete("yap");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    count("make", { d: id });
    setMaking(true);
  }, [id]);
  // ?oku=1 (from the next page of the book) opens the reading mode the same way
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!book || url.searchParams.get("oku") !== "1") return;
    url.searchParams.delete("oku");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    setReading(true);
  }, [book]);
  const original = shared ?? findCocktail(id, creations);
  // on the bar: the glass, its bottles behind it, the one asked for in front (src/lib/stage)
  const [front, setFront] = useState<string | null>(null);
  const w = world ?? "maison";
  const shown = original ? pour(original, choice ?? zero) : null;
  useScene(
    () => shown && drinkScene(shown.c, shown.parts.map((p) => p.id), w, front, (b) => setFront((f) => (f === b ? null : b))),
    `${id}|${w}|${front}|${shown?.swapped}`,
  );
  const own = !!shown && !DRINK[shown.c.id];
  useBench(own && !making ? mixOf({ ...shown.c, ml: analyse(shown.c.parts, shown.c.method).finalVolume }) : null);
  if (!original) {
    return (
      <div className="page-head">
        <h1>404</h1>
        <Link href="/cocktails" className="btn">{t("nav_cocktails")}</Link>
      </div>
    );
  }
  const native = isZeroCocktail(original);
  const wantZero = choice ?? zero;
  const { c, parts, swapped } = pour(original, wantZero);
  const a = analyse(c.parts, c.method);
  const fav = favourites.includes(c.id);
  // the book writes about the original: its steps and its reasons stay with that version
  const told = book && !swapped ? book.d : null;
  const parent = c.parent ? findCocktail(c.parent, creations) : undefined;
  const kids = childrenOf(c.id, allCocktails(world, creations));
  const root = ROOTS.find((r) => r.id === c.root)!;
  const otherWorld = c.world !== "all" && c.world !== world && !c.author;

  // "Yap": the guided making (roadmap 1.3), one step per screen; the link to the steps stays for no script
  const toSteps = (e: React.MouseEvent) => {
    count("make", { d: c.author ? "own" : c.id });
    e.preventDefault();
    setMaking(true);
  };

  // name, ingredients and "Yap" come first; on a phone the glass sits beside the name
  return (
    <article className="drinkpage">
      <header className="detail-head">
        <span className="eyebrow">
          {c.author === "shared" ? t("signature") : c.author ? t("creations") : c.season ? pick(seasonById(c.season)!.name) : c.world === "all" ? t("classics") : pick(worldById(c.world).collection)}
        </span>
        <h1 lang={nameLang(c.name)} style={fitWord(pick(c.name))}>{pick(c.name)}</h1>
        {native ? (
          <p><span className="badge zero">0% · {t("zeroNative")}</span></p>
        ) : (
          <div className="version-toggle" role="group" aria-label={t("zeroToggle")}>
            <button className={!wantZero ? "on" : ""} aria-pressed={!wantZero} onClick={() => setChoice(false)}>{t("original")}</button>
            <button className={wantZero ? "on" : ""} aria-pressed={wantZero} onClick={() => setChoice(true)}>0% · {t("zeroVersion")}</button>
          </div>
        )}
        {otherWorld && (
          // every recipe is open in every world (0.5); this one is a guest from another bar
          <p className="hint from-world">
            {t("fromWorld", { world: worldById(c.world as never).name.en })}{" "}
            <Link className="link" href={`/worlds#${c.world}`}>
              {t("visitWorld")} →
            </Link>
          </p>
        )}
      </header>
      {making && <GuidedMaking c={c} zero={wantZero && !native} servings={servings} onClose={closeMaking} />}
      {reading && book && <Reading c={original} book={book} onClose={closeReading} />}
      {writing && <JournalSheet open={{ drink: original, zero: wantZero && !native }} onClose={closeWriting} />}
      {sharing && <SharePanel cocktail={original} zero={wantZero && !native} onClose={closeShare} />}
      <div className="detail-body">
        <div className="recipe-head">
          <h2 className="recipe-title">{t("ingredients")}</h2>
          {/* Barım 2.0: how many glasses, and ml · oz · cl (remembered) */}
          <div className="recipe-tools">
            <Servings n={servings} onChange={setServings} />
            <UnitSwitch />
          </div>
        </div>
        {swapped && <p className="zero-note">{t("zeroNote")}</p>}
        <ul className="bar-recipe">
          {parts.map((p) => {
            const ing = ingredientById(p.id);
            if (!ing) return null;
            const from = "from" in p && p.from ? p.from.map((f) => pick(ingredientById(f)!.name)).join(", ") : null;
            const m = BOTTLE[ing.id];
            return (
              <li key={p.id + (p.top ? "-top" : "")}>
                {/* the bottle on the bar comes forward */}
                <button className={`bt ${m && m[1] / m[0] > 1.7 ? "" : "lo"}`} aria-pressed={front === ing.id} aria-label={pick(ing.name)} onClick={() => setFront(front === ing.id ? null : ing.id)}>
                  {m && <img src={bottleUrl(ing.id)} alt="" loading="lazy" />}
                </button>
                <span className="nm">
                  <Link href={`/cellar/${ing.id}`} lang={nameLang(ing.name)}>
                    {pick(ing.name)}
                    {from && <small className="instead">{t("insteadOf", { name: from })}</small>}
                  </Link>
                </span>
                <span className="ml">{formatAmount(p.ml, lang, p.top, ing.category, unit, servings)}</span>
              </li>
            );
          })}
        </ul>
        <p className="recipe-meta">
          {servings > 1 && <>{lang === "tr" ? "Kadeh başına" : "Per glass"}: </>}
          {pick(GLASS_LABEL[c.glass])} · {pct(a.abv, lang, 1)} · ≈ {inUnit(Math.round(a.finalVolume), unit, lang)} · ≈ {Math.round(a.kcal)} kcal
        </p>
        <InMyBar ids={[...new Set(parts.map((p) => p.id))]} />
        <div className="detail-actions">
          <a href="#yap" className="btn make-btn" onClick={toSteps} aria-haspopup="dialog">
            {t("make")} <span aria-hidden>→</span>
          </a>
          {!shared?.author && (
            <button className={`btn icon-btn ${fav ? "" : "ghost"}`} onClick={() => toggleFav(c.id)} aria-pressed={fav} aria-label={fav ? t("saved") : t("save")} title={fav ? t("saved") : t("save")}>
              <span className="fav-mark" aria-hidden>{fav ? "♥" : "♡"}</span>
              <span className="lbl">{fav ? t("saved") : t("save")}</span>
            </button>
          )}
          {!shared?.author && (
            <button className="btn ghost icon-btn j-write" onClick={() => setWriting(true)} aria-haspopup="dialog" aria-label={pick(JW.write)} title={pick(JW.write)}>
              <PenIcon /> <span className="lbl">{pick(JW.write)}</span>
            </button>
          )}
          <button className="btn ghost share-btn icon-btn" onClick={() => setSharing(true)} aria-haspopup="dialog" aria-label={t("share")} title={t("share")}>
            <ShareIcon /> <span className="lbl">{t("share")}</span>
          </button>
        </div>
        {!shared?.author && <DrinkJournalLine id={c.id} />}
        {!shared && <MasteryLine id={c.id} />}

        <p className="story">{pick(c.story)}</p>
        {book && (
          <button className="link read-open" onClick={() => setReading(true)} aria-haspopup="dialog">
            {pick(READ.open)} →
          </button>
        )}

        <dl className="facts">
          <div><dt>{t("origin")}</dt><dd>{pick(c.origin)}</dd></div>
          <div><dt>{t("glass")}</dt><dd>{pick(GLASS_LABEL[c.glass])}</dd></div>
          <div><dt>{t("ice")}</dt><dd>{pick(isHot(c) ? HOT_ICE : ICE_LABEL[c.ice])}</dd></div>
          <div><dt>{t("garnish")}</dt><dd>{pick(GARNISHES[c.garnish] ?? GARNISHES.none)}</dd></div>
          <div><dt>{t("finalAbv")}</dt><dd>{pct(a.abv, lang, 1)}</dd></div>
          <div><dt>{t("calories")}</dt><dd>≈ {Math.round(a.kcal)} kcal</dd></div>
        </dl>

        <div className="glass-why">
          <h3>{lang === "tr" ? "Neden bu kadeh?" : "Why this glass?"}</h3>
          <p>{pick(GLASS_WHY[c.glass])}</p>
        </div>

        <section className="make" id="yap">
          <h2>{t("method")}</h2>
          <ol className="steps">
            {(told ? told.steps.map(pick) : stepsFor(c, lang)).map((s) => (
              <li key={s}>{s}</li>
            ))}
            {!told && c.note && <li>{pick(c.note)}</li>}
            {!told && (
              <li>
                {t("garnish")}: {pick(GARNISHES[c.garnish] ?? GARNISHES.none)}.
              </li>
            )}
          </ol>
          {told && (
            <aside className="bar-tip">
              <h3>{t("bookTip")}</h3>
              <p>{pick(told.tip)}</p>
            </aside>
          )}
        </section>

        <WhyItWorks c={c} a={a} lead={told?.why} />

        {book && (
          <section className="told">
            <h2>{t("bookVariations")}</h2>
            <Variations d={book.d} links={book.links} />
          </section>
        )}

        {/* on a phone the taste radar leaves the glass's side and comes here */}
        <section className="detail-taste">
          <h2>{t("tasteProfile")}</h2>
          <FlavorRadar profile={a.profile} size={230} />
        </section>

        {book && (
          <section className="told">
            <h2>{t("bookStory")}</h2>
            {book.d.history.map((x, i) => (
              <p key={i}>{pick(x)}</p>
            ))}
            <button className="link read-open" onClick={() => setReading(true)} aria-haspopup="dialog">
              {pick(READ.open)} →
            </button>
          </section>
        )}

        <h2 style={{ marginTop: 32 }}>{t("nav_lineage")}</h2>
        <p>
          <span className="eyebrow">{t("family")}</span>
          <Link href={`/lineage#${root.id}`} className="link" style={{ padding: 0, color: "var(--ink)" }}>
            {pick(root.name)} — <span className="muted">{pick(root.formula)}</span>
          </Link>
        </p>
        {parent && (
          <p>
            <span className="eyebrow">{t("descendsFrom")}</span>
            <Link href={`/cocktails/${parent.id}`} lang={nameLang(parent.name)}>{pick(parent.name)} →</Link>
          </p>
        )}
        {kids.length > 0 && (
          <p>
            <span className="eyebrow">{t("children")}</span>
            {kids.map((k, i) => (
              <span key={k.id}>
                {i > 0 && " · "}
                <Link href={`/cocktails/${k.id}`} lang={nameLang(k.name)}>{pick(k.name)}</Link>
              </span>
            ))}
          </p>
        )}
      </div>
    </article>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden className="share-icon">
      <path d="M12 3 V15 M7 8 L12 3 L17 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 12 V19 A2 2 0 0 0 7 21 H17 A2 2 0 0 0 19 19 V12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** "Neden işe yarıyor?": the recipe's roles as a proportion bar, then why it balances. */
function WhyItWorks({ c, a, lead }: { c: Cocktail; a: ReturnType<typeof analyse>; lead?: L }) {
  const { pick, t } = usePrefs();
  const { segments, points } = explain(c, a);
  const total = segments.reduce((s, x) => s + x.ml, 0) || 1;
  return (
    <section className="why">
      <h2>{t("whyTitle")}</h2>
      {lead && <p className="why-lead">{pick(lead)}</p>}
      {/* the bar only shows proportion; the words sit in a legend under it, readable at any width (0.8) */}
      <div className="why-bar" aria-hidden>
        {segments.map((s) => (
          <span key={s.role} className={`why-seg r-${s.role}`} style={{ flexGrow: s.ml }} />
        ))}
      </div>
      <ul className="why-legend">
        {segments.map((s) => (
          <li key={s.role}>
            <i className={`why-dot r-${s.role}`} aria-hidden />
            <b>{pick(ROLE_LABEL[s.role])}</b>
            <small>{s.names.map((id) => pick(ingredientById(id)!.name)).join(" · ")}</small>
            <span>%{Math.round((s.ml / total) * 100)}</span>
          </li>
        ))}
      </ul>
      <ul className="why-points">
        {points.map((p, i) => (
          <li key={i}>{pick(p)}</li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Barım 2.0 on a drink: how much of it is on the visitor's shelf, and the missing things onto the
 * shopping list in one tap. Only for a visitor who has started a shelf (and once it is read).
 */
function InMyBar({ ids }: { ids: string[] }) {
  const { ready, bar, shopping, set, lang, pick } = usePrefs();
  if (!ready || bar.length === 0) return null;
  const missing = ids.filter((id) => !bar.includes(id));
  const listed = missing.every((id) => shopping.includes(id));
  const names = missing.map((id) => pick(ingredientById(id)!.name)).join(", ");
  const tr = lang === "tr";
  return (
    <p className={`in-bar ${missing.length === 0 ? "all" : ""}`}>
      <Link href="/bar" className="link">{tr ? "Barım" : "My Bar"}</Link>
      <span>
        {missing.length === 0
          ? tr ? "Hepsi rafında: hemen yapabilirsin." : "All on your shelf: you can make it now."
          : tr ? `${ids.length - missing.length}/${ids.length} rafında · eksik: ${names}` : `${ids.length - missing.length}/${ids.length} on your shelf · missing: ${names}`}
      </span>
      {missing.length > 0 &&
        (listed ? (
          <Link href="/bar#liste" className="chip on">{tr ? "Listede" : "On the list"} ✓</Link>
        ) : (
          <button className="chip" onClick={() => set({ shopping: addToList(shopping, missing, bar) })}>
            {tr ? "Eksikleri listeye ekle" : "Add what's missing to the list"}
          </button>
        ))}
    </p>
  );
}
