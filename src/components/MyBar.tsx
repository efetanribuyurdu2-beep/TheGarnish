"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Bottle } from "@/components/Bottle";
import { CocktailCard } from "@/components/CocktailCard";
import { UnitSwitch } from "@/components/UnitSwitch";
import { CATEGORY_LABEL, INGREDIENTS, ingredientById } from "@/core/data/ingredients";
import type { Cocktail, IngredientCategory, L } from "@/core/types";
import { allCocktails } from "@/lib/catalog";
import { usePrefs } from "@/lib/prefs";
import { fold } from "@/lib/search";
import { shelfScene } from "@/lib/stage/scenes";
import { useScene } from "@/lib/stage/useScene";
import { nameLang } from "@/lib/ui";
import { SHELVES, addToList, bestPair, firstSentence, listText, needsOf, nextBottles, opens, shopOrder, type BarDrink, type NextBottle } from "@/lib/bar";

/**
 * Barım 2.0 (roadmap 1.6): the shelf, what it makes, the next bottle to buy ("+14 tarif"), a
 * pair worth buying together, the kitchen, the shopping list and the measure recipes are read in.
 * An empty shelf starts from the quick shelves. Everything is the visitor's own (localStorage):
 * /bar is a MINE page, drawn once it is read.
 */

const l = (tr: string, en: string): L => ({ tr, en });
export const MB = {
  bottles: l("şişe ve malzeme", "bottles and things"),
  ready: l("içki hazır", "drinks ready"),
  near: l("bir malzeme uzakta", "one thing away"),
  onList: l("listede", "on the list"),
  measure: l("Ölçü", "Measure"),
  startTitle: l("Rafını hızlı kur", "Set up your shelf"),
  startText: l("Bir rafla başla, sonra tek tek düzelt. Mutfaktakiler çoğu kokteylin yarısıdır.", "Start from a shelf, then fix it bottle by bottle. The kitchen is half of most cocktails."),
  addShelf: l("Rafa ekle", "Add to my bar"),
  added: l("Rafında", "On your bar"),
  opensN: l("+{n} tarif", "+{n} recipes"),
  withKitchen: l("mutfakla +{n}", "with the kitchen +{n}"),
  quickAdd: l("Hızlı ekle", "Quick add"),
  nextTitle: l("Sıradaki şişe", "Your next bottle"),
  nextText: l("Rafına en çok tarifi açacak şişeler. Sayılar senin rafına göre.", "The bottles that open most for your shelf. The numbers are your shelf's."),
  unlocks: l("Hemen açılanlar", "Opens now"),
  closer: l("{n} tarifi bir adım yaklaştırır", "brings {n} more within one step"),
  uses: l("{n} tarifte geçiyor", "used in {n} recipes"),
  more: l("+{n} daha", "+{n} more"),
  have: l("Bende var", "I have it"),
  toList: l("Listeye ekle", "Add to list"),
  listed: l("Listede", "On the list"),
  pairTitle: l("İkisi birlikte", "The two together"),
  pairText: l("Tek başına az, birlikte çok şey açan iki şişe.", "Two bottles that open little alone and much together."),
  bothToList: l("İkisini listeye ekle", "Add both to the list"),
  kitchenTitle: l("Mutfaktan", "From the kitchen"),
  kitchenText: l("Şişe değil ama bunlar da tarif açar.", "Not bottles, but these open recipes too."),
  readyTitle: l("Şu an yapabileceklerin", "You can make now"),
  readyNone: l("Henüz hazır içki yok. Rafına ekledikçe burası dolar.", "Nothing ready yet. This fills as your shelf does."),
  nearTitle: l("Bir malzeme uzakta", "One ingredient away"),
  missing: l("Eksik", "Missing"),
  listTitle: l("Alışveriş listesi", "Shopping list"),
  listEmpty: l("Liste boş. Sıradaki şişelerden ya da eksik malzemelerden ekle.", "The list is empty. Add from your next bottles or the missing ingredients."),
  listOpens: l("Hepsini alınca +{n} tarif", "Buy it all: +{n} recipes"),
  look: l("Etikette", "On the label"),
  bought: l("Aldım", "Bought"),
  boughtAll: l("Hepsini aldım", "Bought it all"),
  remove: l("Listeden çıkar", "Take off the list"),
  share: l("Listeyi paylaş", "Share the list"),
  copied: l("Kopyalandı", "Copied"),
  clearList: l("Listeyi temizle", "Clear the list"),
  listHead: l("Garnish · Alışveriş listesi", "Garnish · Shopping list"),
  party: l("Bir parti mi? Miktarlarıyla liste için", "A party? For a list with amounts, use the"),
  partyLink: l("parti planlayıcı", "party planner"),
  shelfTitle: l("Rafın", "Your shelf"),
  shelfText: l("Evindeki şişeleri ve malzemeleri işaretle.", "Tick the bottles and things you have at home."),
  edit: l("Rafını düzenle", "Edit your shelf"),
  find: l("Malzeme ara", "Find an ingredient"),
  all: l("Tümü", "All"),
  mine: l("Bende olanlar", "What I have"),
  usedIn: l("{n} tarif", "{n} recipes"),
  none: l("Bu aramada malzeme yok.", "No ingredient matches."),
  clear: l("Rafı boşalt", "Empty the shelf"),
  sure: l("Emin misin? Raf boşalır, liste kalır.", "Sure? The shelf empties, the list stays."),
};

type Say = (x: L, vars?: Record<string, string | number>) => string;

/** which bottles come to the front of the bar first */
const RANK: IngredientCategory[] = ["spirit", "liqueur", "wine", "bitters"];
const rank = (c: IngredientCategory) => (RANK.indexOf(c) + 1 || 9);

export function MyBar({ children }: { children: React.ReactNode }) {
  const { bar, set, world, creations, pick, zero, shopping, lang } = usePrefs();
  const say: Say = (x, vars) => {
    let s = pick(x);
    for (const [k, v] of Object.entries(vars ?? {})) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  };
  const list = useMemo(() => allCocktails(world, creations), [world, creations]);
  const rows = useMemo(() => needsOf(list, bar, zero), [list, bar, zero]);
  const blank = useMemo(() => needsOf(list, [], zero), [list, zero]);
  // the alcohol-free shelf is counted in its 0% versions, whatever the switch says
  const other = useMemo(() => needsOf(list, bar, !zero), [list, bar, zero]);
  const ready = rows.filter((r) => r.need.length === 0);
  const almost = rows.filter((r) => r.need.length === 1);
  const bottles = useMemo(() => nextBottles(rows, "bottle"), [rows]);
  const kitchen = useMemo(() => nextBottles(rows, "kitchen").filter((k) => k.unlocks.length > 0).slice(0, 6), [rows]);
  const pair = useMemo(() => bestPair(rows, nextBottles(rows)), [rows]);
  const empty = bar.length === 0;

  const owned = new Set(bar);
  const listed = new Set(shopping);
  const add = (ids: string[]) => set({ shopping: addToList(shopping, ids, bar) });
  const own = (ids: string[]) => set({ bar: [...new Set([...bar, ...ids])], shopping: shopping.filter((x) => !ids.includes(x)) });

  // the visitor's own bottles stand on the bar, the strong ones in front
  const router = useRouter();
  const w = world ?? "maison";
  const front = bar.map((id) => ingredientById(id)).filter((i) => !!i).sort((a, b) => rank(a.category) - rank(b.category)).slice(0, 7).map((i) => i.id);
  useScene(() => shelfScene(w, front, (id) => router.push(`/cellar/${id}`)), `${w}|${front.join()}`);

  return (
    <>
      <article className="drinkpage bar-page">
      {children}
      <div className="mb-ledger">
        <div className="pp-stats mb-stats">
          <a className="stat" href="#raf"><b>{bar.length}</b><small>{pick(MB.bottles)}</small></a>
          <div className="stat"><b>{ready.length}</b><small>{pick(MB.ready)}</small></div>
          <div className="stat"><b>{almost.length}</b><small>{pick(MB.near)}</small></div>
          <a className="stat" href="#liste"><b>{shopping.length}</b><small>{pick(MB.onList)}</small></a>
        </div>
        <div className="mb-measure">
          <span className="eyebrow">{pick(MB.measure)}</span>
          <UnitSwitch />
        </div>
      </div>
      <p><a className="btn" href={empty ? "#raf-kur" : "#siradaki"}>{pick(empty ? MB.startTitle : MB.nextTitle)} ↓</a></p>
      </article>

      {!empty && (
        <section className="section mb-shelfrow">
        <ul className="rack bottles mb-mine">
          {bar.map((id) => ingredientById(id)).filter((i) => !!i).map((i) => (
            <li key={i.id} className="tile">
              <Link href={`/cellar/${i.id}`}>
                <span className="tile-glass"><Bottle ing={i} size={74} /></span>
                <span className="tile-name" lang={nameLang(i.name)}>{pick(i.name)}</span>
              </Link>
            </li>
          ))}
        </ul>
        </section>
      )}
      {empty && <QuickShelves rows={rows} other={other} owned={owned} own={own} say={say} />}
      {empty && <Shelf open say={say} blank={blank} />}

      {!empty && (
        <section className="section mb-next" id="siradaki">
          <h2>{pick(MB.nextTitle)}</h2>
          <p className="muted mb-lead">{pick(MB.nextText)}</p>
          <div className="mb-picks">
            {bottles.slice(0, 3).map((b, i) => (
              <Pick key={b.id} b={b} first={i === 0} listed={listed.has(b.id)} add={add} own={own} say={say} />
            ))}
          </div>
          {pair && (
            <div className="mb-pair card">
              <div className="mb-pair-bottles" aria-hidden>
                {pair.ids.map((id) => <Bottle key={id} ing={ingredientById(id)!} size={40} />)}
              </div>
              <div>
                <span className="eyebrow">{pick(MB.pairTitle)}</span>
                <h3>
                  {pair.ids.map((id, i) => (
                    <span key={id}>
                      {i > 0 && " + "}
                      <Link href={`/cellar/${id}`} lang={nameLang(ingredientById(id)!.name)}>{pick(ingredientById(id)!.name)}</Link>
                    </span>
                  ))}
                  <b className="mb-plus">{say(MB.opensN, { n: pair.opens.length })}</b>
                </h3>
                <p className="muted">{pick(MB.pairText)} <Names drinks={pair.opens} max={5} say={say} /></p>
              </div>
              {pair.ids.every((id) => listed.has(id)) ? (
                <a className="btn ghost" href="#liste">{pick(MB.listed)} ✓</a>
              ) : (
                <button className="btn ghost" onClick={() => add(pair.ids)}>{pick(MB.bothToList)}</button>
              )}
            </div>
          )}
          {kitchen.length > 0 && (
            <div className="mb-kitchen">
              <h3 className="eyebrow">{pick(MB.kitchenTitle)}</h3>
              <p className="muted">{pick(MB.kitchenText)}</p>
              <ul>
                {kitchen.map((k) => {
                  const ing = ingredientById(k.id)!;
                  return (
                    <li key={k.id}>
                      <i style={{ background: ing.color }} aria-hidden />
                      <Link href={`/cellar/${k.id}`} lang={nameLang(ing.name)}>{pick(ing.name)}</Link>
                      <b className="mb-plus">{say(MB.opensN, { n: k.unlocks.length })}</b>
                      <button className="chip" onClick={() => own([k.id])}>{pick(MB.have)}</button>
                      {listed.has(k.id) ? (
                        <a className="chip on" href="#liste">{pick(MB.listed)} ✓</a>
                      ) : (
                        <button className="chip" onClick={() => add([k.id])}>{pick(MB.toList)}</button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      )}

      {!empty && (
        <section className="section">
          <h2>{pick(MB.readyTitle)} · {ready.length}</h2>
          {ready.length === 0 ? <p className="muted">{pick(MB.readyNone)}</p> : <div className="grid">{ready.map(({ c }) => <CocktailCard key={c.id} c={c} />)}</div>}
        </section>
      )}
      {!empty && almost.length > 0 && (
        <section className="section">
          <h2>{pick(MB.nearTitle)} · {almost.length}</h2>
          <div className="grid">
            {almost.map(({ c, need }) => {
              const ing = ingredientById(need[0])!;
              return (
                <CocktailCard
                  key={c.id}
                  c={c}
                  note={
                    <p className="hint warn mb-miss">
                      {pick(MB.missing)}: <span lang={nameLang(ing.name)}>{pick(ing.name)}</span>
                    </p>
                  }
                  action={
                    <div className="mb-miss-act">
                      {listed.has(ing.id) ? (
                        <a className="chip on" href="#liste">{pick(MB.listed)} ✓</a>
                      ) : (
                        <button className="chip" onClick={() => add([ing.id])}>{pick(MB.toList)}</button>
                      )}
                    </div>
                  }
                />
              );
            })}
          </div>
        </section>
      )}

      <ShoppingList rows={rows} say={say} lang={lang} />

      {!empty && <QuickShelves rows={rows} other={other} owned={owned} own={own} say={say} compact />}
      {!empty && <Shelf say={say} blank={blank} />}
    </>
  );
}

/** A few drink names, linked, then "+3 more". */
function Names({ drinks, max, say }: { drinks: Cocktail[]; max: number; say: Say }) {
  const { pick } = usePrefs();
  const shown = drinks.slice(0, max);
  return (
    <span className="mb-names">
      {shown.map((c, i) => (
        <span key={c.id}>
          {i > 0 && ", "}
          <Link href={`/cocktails/${c.id}`} lang={nameLang(c.name)}>{pick(c.name)}</Link>
        </span>
      ))}
      {drinks.length > max && <> {say(MB.more, { n: drinks.length - max })}</>}
    </span>
  );
}

/** One of the next bottles: drawn, what it opens now, what it brings closer, the label to look for. */
function Pick({ b, first, listed, add, own, say }: { b: NextBottle; first: boolean; listed: boolean; add: (ids: string[]) => void; own: (ids: string[]) => void; say: Say }) {
  const { pick } = usePrefs();
  const ing = ingredientById(b.id)!;
  return (
    <article className={`card mb-pick ${first ? "first" : ""}`}>
      <div className="mb-pick-bottle" aria-hidden>
        <Bottle ing={ing} size={first ? 58 : 48} />
      </div>
      <div className="mb-pick-body">
        <span className="eyebrow">{pick(CATEGORY_LABEL[ing.category])}</span>
        <h3>
          <Link href={`/cellar/${ing.id}`} lang={nameLang(ing.name)}>{pick(ing.name)}</Link>
        </h3>
        <p className="mb-pick-n">
          {b.unlocks.length > 0 ? <b className="mb-plus big">{say(MB.opensN, { n: b.unlocks.length })}</b> : <span className="muted">{say(MB.uses, { n: b.uses })}</span>}
          {b.closer.length > 0 && <small> · {say(MB.closer, { n: b.closer.length })}</small>}
        </p>
        {b.unlocks.length > 0 && (
          <p className="mb-pick-drinks">
            <Names drinks={b.unlocks} max={4} say={say} />
          </p>
        )}
        {ing.choose && (
          <p className="mb-look">
            <span className="eyebrow">{pick(MB.look)}</span> {firstSentence(pick(ing.choose))}
          </p>
        )}
        <div className="mb-pick-actions">
          {listed ? (
            <a className="btn" href="#liste">{pick(MB.listed)} ✓</a>
          ) : (
            <button className="btn" onClick={() => add([b.id])}>{pick(MB.toList)}</button>
          )}
          <button className="btn ghost" onClick={() => own([b.id])}>{pick(MB.have)}</button>
        </div>
      </div>
    </article>
  );
}

/** The quick shelves: a whole shelf in one tap, with what it would open. */
function QuickShelves({ rows, other, owned, own, say, compact }: { rows: BarDrink[]; other: BarDrink[]; owned: Set<string>; own: (ids: string[]) => void; say: Say; compact?: boolean }) {
  const { pick, zero } = usePrefs();
  const mine = rows;
  const kitchen = SHELVES.find((s) => s.id === "kitchen")!.ids;
  const shelves = [...SHELVES].sort((a, b) => Number(!!b.zero === zero) - Number(!!a.zero === zero));
  return (
    <section className={`section mb-start ${compact ? "compact" : ""}`} id="raf-kur">
      <h2>{pick(compact ? MB.quickAdd : MB.startTitle)}</h2>
      {!compact && <p className="muted mb-lead">{pick(MB.startText)}</p>}
      <div className="mb-shelves">
        {shelves.map((s) => {
          const missing = s.ids.filter((id) => !owned.has(id));
          const rows = !!s.zero === zero ? mine : other;
          const done = missing.length === 0;
          const n = opens(rows, missing).length;
          const withK = s.id === "kitchen" ? 0 : opens(rows, [...missing, ...kitchen.filter((id) => !owned.has(id))]).length;
          return (
            <article key={s.id} className={`card mb-shelf ${done ? "done" : ""}`}>
              <div className="mb-shelf-row" aria-hidden>
                {s.ids.slice(0, compact ? 5 : 7).map((id) => <Bottle key={id} ing={ingredientById(id)!} size={compact ? 18 : 22} />)}
              </div>
              <h3>{pick(s.name)}</h3>
              {!compact && <p className="muted">{pick(s.line)}</p>}
              <p className="mb-shelf-n">
                {!done && n > 0 && <b className="mb-plus">{say(MB.opensN, { n })}</b>}
                {!done && withK > n && <small>{n > 0 && " · "}{say(MB.withKitchen, { n: withK })}</small>}
              </p>
              {done ? (
                <span className="chip on">{pick(MB.added)} ✓</span>
              ) : (
                <button className="btn ghost" onClick={() => own(missing)}>
                  {pick(MB.addShelf)}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

/** The shopping list: in shop order, what to look for, bought → onto the shelf, shared as text. */
function ShoppingList({ rows, say, lang }: { rows: BarDrink[]; say: Say; lang: "tr" | "en" }) {
  const { pick, shopping, bar, set } = usePrefs();
  const [copied, setCopied] = useState(false);
  const opened = opens(rows, shopping);
  const forItem = (id: string) => opened.filter((c) => rows.find((r) => r.c === c)!.need.includes(id)).length;
  const bought = (ids: string[]) => set({ bar: [...new Set([...bar, ...ids])], shopping: shopping.filter((x) => !ids.includes(x)) });
  const share = async () => {
    const text = listText(shopping, lang, pick(MB.listHead));
    try {
      if (navigator.share) return await navigator.share({ title: pick(MB.listHead), text });
    } catch {
      return; // the visitor closed the share sheet
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      /* no clipboard: nothing to do */
    }
  };
  return (
    <section className="section mb-list" id="liste">
      <h2>{pick(MB.listTitle)}{shopping.length > 0 && ` · ${shopping.length}`}</h2>
      {shopping.length === 0 ? (
        <p className="muted">{pick(MB.listEmpty)}</p>
      ) : (
        <>
          {opened.length > 0 && <p className="mb-list-opens"><b className="mb-plus">{say(MB.listOpens, { n: opened.length })}</b></p>}
          <ul className="mb-lines card">
            {shopOrder(shopping).map((id) => {
              const ing = ingredientById(id)!;
              const n = forItem(id);
              return (
                <li key={id}>
                  <span className="mb-line-bottle" aria-hidden>
                    <Bottle ing={ing} size={22} />
                  </span>
                  <span className="mb-line-name">
                    <Link href={`/cellar/${id}`} lang={nameLang(ing.name)}>{pick(ing.name)}</Link>
                    {ing.choose && <small>{firstSentence(pick(ing.choose))}</small>}
                  </span>
                  <span className="mb-line-n">{n > 0 ? say(MB.opensN, { n }) : ""}</span>
                  <button className="chip" onClick={() => bought([id])}>{pick(MB.bought)} ✓</button>
                  <button className="mb-x" onClick={() => set({ shopping: shopping.filter((x) => x !== id) })} aria-label={`${pick(MB.remove)}: ${pick(ing.name)}`} title={pick(MB.remove)}>
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mb-list-actions">
            <button className="btn" onClick={share}>{copied ? `${pick(MB.copied)} ✓` : pick(MB.share)}</button>
            <button className="btn ghost" onClick={() => bought(shopping)}>{pick(MB.boughtAll)}</button>
            <button className="link" onClick={() => set({ shopping: [] })}>{pick(MB.clearList)}</button>
          </div>
        </>
      )}
      <p className="muted mb-party">
        {pick(MB.party)} <Link className="link" href="/party">{pick(MB.partyLink)} →</Link>
      </p>
    </section>
  );
}

/** Every ingredient, by category, the most used first, with a search and "what I have". */
function Shelf({ open, say, blank }: { open?: boolean; say: Say; blank: BarDrink[] }) {
  const { pick, bar, toggleBar, set } = usePrefs();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<IngredientCategory | "all" | "mine">("all");
  const [sure, setSure] = useState(false);
  const owned = new Set(bar);
  const uses = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of blank) for (const id of r.need) m.set(id, (m.get(id) ?? 0) + 1);
    return m;
  }, [blank]);
  const cats = Object.keys(CATEGORY_LABEL) as IngredientCategory[];
  const words = fold(q).split(/\s+/).filter(Boolean);
  const match = (id: string) => {
    const ing = ingredientById(id)!;
    const hay = fold(`${ing.name.tr} ${ing.name.en}`);
    return words.every((w) => hay.includes(w));
  };
  const shown = INGREDIENTS.filter((i) => (cat === "mine" ? owned.has(i.id) : cat === "all" || i.category === cat) && match(i.id));
  const body = (
    <>
      <div className="mb-filter">
        <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={pick(MB.find)} aria-label={pick(MB.find)} />
        <div className="chips" role="group">
          {(["all", "mine", ...cats] as const).map((k) => (
            <button key={k} className={`chip ${cat === k ? "on" : ""}`} aria-pressed={cat === k} onClick={() => setCat(k)}>
              {k === "all" ? pick(MB.all) : k === "mine" ? `${pick(MB.mine)} · ${bar.length}` : pick(CATEGORY_LABEL[k])}
            </button>
          ))}
        </div>
      </div>
      {shown.length === 0 && <p className="muted">{pick(MB.none)}</p>}
      <div className="bar-groups">
        {cats.map((k) => {
          const here = shown.filter((i) => i.category === k).sort((a, b) => (uses.get(b.id) ?? 0) - (uses.get(a.id) ?? 0));
          if (here.length === 0) return null;
          return (
            <div key={k} className="family">
              <span className="eyebrow">{pick(CATEGORY_LABEL[k])}</span>
              {here.map((i) => (
                <label key={i.id} className={`bottle ${owned.has(i.id) ? "in" : ""}`}>
                  <input type="checkbox" checked={owned.has(i.id)} onChange={() => toggleBar(i.id)} />
                  <Bottle ing={i} size={34} />
                  <span lang={nameLang(i.name)}>{pick(i.name)}</span>
                  {(uses.get(i.id) ?? 0) > 0 && <small>{say(MB.usedIn, { n: uses.get(i.id)! })}</small>}
                </label>
              ))}
            </div>
          );
        })}
      </div>
      {bar.length > 0 && (
        <div className="row-gap mb-clear">
          {sure ? (
            <>
              <span className="muted">{pick(MB.sure)}</span>
              <button className="btn ghost" onClick={() => (set({ bar: [] }), setSure(false))}>{pick(MB.clear)}</button>
            </>
          ) : (
            <button className="link" onClick={() => setSure(true)}>{pick(MB.clear)}</button>
          )}
        </div>
      )}
    </>
  );
  if (open)
    return (
      <section className="section mb-shelf-all" id="raf">
        <h2>{pick(MB.shelfTitle)}</h2>
        <p className="muted mb-lead">{pick(MB.shelfText)}</p>
        {body}
      </section>
    );
  return (
    <details className="section mb-shelf-all" id="raf">
      <summary className="btn ghost">
        {pick(MB.edit)} · {bar.length}
      </summary>
      {body}
    </details>
  );
}
