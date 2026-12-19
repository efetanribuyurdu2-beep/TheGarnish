"use client";

import Link from "next/link";
import { useState } from "react";
import { ingredientById } from "@/core/data/ingredients";
import { JA, JA_SECTION, JA_WORLD } from "@/data/ja";
import { worldById, type World } from "@/core/data/worlds";
import { analyse } from "@/core/balance";
import { usePrefs } from "@/lib/prefs";
import type { Cocktail, L, Root, WorldId } from "@/core/types";
import { isZeroCocktail, pour } from "@/core/zero";
import { isClassic, isShot, otherWorlds } from "@/lib/catalog";
import { useSeason } from "@/lib/useSeason";

/**
 * The world's own printed menu: the first thing a visitor sees on /cocktails.
 * Every world sets its menu in its own way: an Art Deco carte, a meyhane list
 * under an arch, a flight manifest, a speakeasy card with prices in cents, a
 * vertical oshinagaki, an apothecary's formulary, a bamboo grog log, a birch
 * bark scroll and a bistro chalkboard.
 *
 * Every recipe is on every world's menu (roadmap 0.5): after the season, this
 * bar's own signatures, the visitor's own and the classics comes "From our guest
 * bars", the other eight worlds' signatures, each under its own bar's name (a
 * tap opens it; the lines are in the HTML either way).
 */

type Mark = (c: Cocktail, i: number, abv: number) => string;

const ROMAN: [number, string][] = [[100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
const roman = (n: number) => {
  let out = "";
  for (const [v, r] of ROMAN)
    while (n >= v) {
      out += r;
      n -= v;
    }
  return out;
};
const KANJI = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
const kanji = (n: number) => (n <= 10 ? KANJI[n - 1] : n < 20 ? `十${KANJI[n - 11]}` : `${KANJI[Math.floor(n / 10) - 1]}十${n % 10 ? KANJI[(n % 10) - 1] : ""}`);
const arabic = (n: number) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);
const hash = (s: string) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
/** classical planet signs for the six families (present in ordinary fonts, unlike the alchemical block) */
const PLANET: Record<Root, string> = { oldfashioned: "♄", martini: "☿", daiquiri: "☽", sidecar: "☉", highball: "♃", flip: "♀" };

export const MARK: Record<WorldId, Mark> = {
  maison: (_c, i) => `No. ${roman(i + 1)}`,
  anatolia: (_c, i) => arabic(i + 1),
  cosmos: (c) => {
    const h = hash(c.id);
    return `${String(h % 24).padStart(2, "0")}h ${String((h >>> 5) % 60).padStart(2, "0")}m · ${(h >>> 11) % 2 ? "+" : "−"}${(h >>> 12) % 89}°`;
  },
  jazz: (_c, _i, abv) => `${abv > 0.24 ? 50 : abv > 0.14 ? 35 : abv > 0.01 ? 25 : 15}¢`,
  sakura: (_c, i) => kanji(i + 1),
  alchemist: (c) => PLANET[c.root],
  tiki: (_c, _i, abv) => "●".repeat(abv > 0.24 ? 3 : abv > 0.13 ? 2 : abv > 0.01 ? 1 : 0).padEnd(3, "○"),
  boreal: (_c, _i, abv) => `❄ ${Math.round(abv * 100)}°`,
  riviera: (c, i) => c.year ?? `N° ${i + 1}`,
};

export const HEAD: Record<WorldId, { kicker: L; foot: L }> = {
  maison: { kicker: { tr: "Carte des Cocktails", en: "Carte des Cocktails" }, foot: { tr: "Her kokteyl siparişle, kristal kadehte hazırlanır.", en: "Every cocktail is mixed to order and served in crystal." } },
  anatolia: { kicker: { tr: "Fasıl · Kadeh · Meze", en: "Fasıl · Glass · Meze" }, foot: { tr: "Şerefe! Masanıza bir tabak leblebi ve kavun ikramımızdır.", en: "Şerefe! A plate of roasted chickpeas and melon comes with every table." } },
  cosmos: { kicker: { tr: "Uçuş Manifestosu · Sektör 9", en: "Flight Manifest · Sector 9" }, foot: { tr: "Koordinatlar yaklaşıktır. Yer çekimi bu katta isteğe bağlıdır.", en: "Coordinates approximate. Gravity on this deck is optional." } },
  jazz: { kicker: { tr: "Yalnızca üyeler · Est. 1923", en: "Members only · Est. 1923" }, foot: { tr: "Kapıdaki adama parolayı fısılda. Kimseye söyleme.", en: "Whisper the password to the man at the door. Tell no one." } },
  sakura: { kicker: { tr: "お品書き · Oshinagaki", en: "お品書き · Oshinagaki" }, foot: { tr: "Buz elde yontulur. Bir yudum, bir mevsim.", en: "Ice is carved by hand. One sip, one season." } },
  alchemist: { kicker: { tr: "Liber Potionum · Formüller ve İksirler", en: "Liber Potionum · Formulae & Elixirs" }, foot: { tr: "Her işaret bir aileyi gösterir: ♄ ağır, ☿ berrak, ☽ ekşi, ☉ altın, ♃ ferah, ♀ kadifemsi.", en: "Each sign marks a family: ♄ weighty, ☿ clear, ☽ sour, ☉ golden, ♃ airy, ♀ velvety." } },
  tiki: { kicker: { tr: "Grog Defteri · Lagün Barı", en: "Grog Log · Lagoon Bar" }, foot: { tr: "● Mana gücü: ne kadar dolu, o kadar sert. Mahalo!", en: "● Mana strength: the fuller, the stronger. Mahalo!" } },
  boreal: { kicker: { tr: "Меню · Meny · Menü", en: "Меню · Meny · Menu" }, foot: { tr: "❄ Derece, alkol oranıdır. Skål! На здоровье!", en: "❄ Degrees mean strength. Skål! На здоровье!" } },
  riviera: { kicker: { tr: "La Carte · Il Menù · Το Μενού", en: "La Carte · Il Menù · Το Μενού" }, foot: { tr: "Yıllar, kokteylin doğduğu bağ bozumudur. Santé · Salute · Γειά μας!", en: "Years are each cocktail's vintage. Santé · Salute · Γειά μας!" } },
};

const nameLang = (l: L) => (l.tr === l.en ? "en" : undefined);

export function Item({ c, i, world }: { c: Cocktail; i: number; world: WorldId }) {
  const { pick, zero } = usePrefs();
  const shown = pour(c, zero).c;
  const a = analyse(shown.parts, shown.method);
  const ings = shown.parts
    .filter((p) => p.ml >= 5)
    .slice(0, 4)
    .map((p) => {
      const ing = ingredientById(p.id);
      return ing ? pick(ing.name) : p.id;
    })
    .join(" · ");
  return (
    <li className="wm-item">
      <Link href={`/cocktails/${c.id}`}>
        {world === "sakura" && JA[c.id] && (
          <span className="wm-ja" lang="ja">
            {/* digits stand upright, side by side, inside vertical text (tate-chū-yoko) */}
            {JA[c.id].split(/(\d+)/).map((part, k) => (/^\d+$/.test(part) ? <span key={k} className="tcy">{part}</span> : part))}
          </span>
        )}
        <span className="wm-name" lang={nameLang(c.name)}>
          {pick(c.name)}
          {(isZeroCocktail(c) || zero) && <small className="wm-zero">0%</small>}
        </span>
        <span className="wm-leader" aria-hidden />
        <span className="wm-mark">{MARK[world](c, i, a.abv)}</span>
        <span className="wm-ings">{ings}</span>
      </Link>
    </li>
  );
}

function Section({ title, ja, list, world, offset = 0 }: { title: string; ja?: string; list: Cocktail[]; world: WorldId; offset?: number }) {
  if (!list.length) return null;
  return (
    <section className="wm-section">
      <h2 className="wm-section-title">
        {world === "sakura" && ja && (
          <span className="wm-ja" lang="ja">
            {ja}
          </span>
        )}
        <span>{title}</span>
      </h2>
      <ol className="wm-list">
        {list.map((c, i) => (
          <Item key={c.id} c={c} i={i + offset} world={world} />
        ))}
      </ol>
    </section>
  );
}

/** Each guest bar's sign on the menu (a plain glyph, so it takes the host menu's ink). */
const GLYPH: Record<WorldId, string> = { maison: "◆", anatolia: "◉", cosmos: "✦", jazz: "♫", sakura: "❀", alchemist: "☿", tiki: "☀", boreal: "❄", riviera: "❦" };

/** One guest bar on the host's menu: its name, where it is from, how many drinks; a tap opens its list. */
function Guest({ from, list, world, offset, open, onToggle }: { from: World; list: Cocktail[]; world: WorldId; offset: number; open: boolean; onToggle: () => void }) {
  const { pick, t } = usePrefs();
  if (!list.length) return null;
  return (
    <div className={`wm-guest ${open ? "open" : ""}`}>
      <h3 className="wm-guest-title">
        <button className="wm-guest-head" aria-expanded={open} aria-controls={`wm-guest-${from.id}`} onClick={onToggle}>
          <span className="wm-guest-glyph" aria-hidden>
            {GLYPH[from.id]}
          </span>
          {world === "sakura" && (
            <span className="wm-guest-ja" lang="ja">
              {JA_WORLD[from.id]}
            </span>
          )}
          <span className="wm-guest-bar" lang={nameLang(from.bar)}>
            {pick(from.bar)}
          </span>
          <span className="wm-guest-from">
            <span lang="en">{from.name.en}</span> · {pick(from.collection)}
          </span>
          <span className="wm-guest-n">{t("drinksN", { n: list.length })}</span>
          <span className="wm-guest-chev" aria-hidden />
        </button>
      </h3>
      {/* drawn on the server either way, so every drink is a link in the page */}
      <ol className="wm-list" id={`wm-guest-${from.id}`} hidden={!open}>
        {list.map((c, i) => (
          <Item key={c.id} c={c} i={i + offset} world={world} />
        ))}
      </ol>
    </div>
  );
}

export function WorldMenu({ list, onShowAll }: { list: Cocktail[]; onShowAll: () => void }) {
  const { world, pick, t } = usePrefs();
  const id = world ?? "maison";
  const w = worldById(id);
  const head = HEAD[id];
  const signatures = list.filter((c) => c.world === id && !c.author);
  const own = list.filter((c) => c.author);
  const classics = list.filter((c) => isClassic(c) && !isShot(c));
  const shots = list.filter((c) => isClassic(c) && isShot(c));
  const season = useSeason();
  const seasonal = season ? list.filter((c) => c.season === season.id) : [];
  const n = seasonal.length;
  const guests = otherWorlds(id).map((o) => ({ o, list: list.filter((c) => c.world === o.id && !c.author) }));
  const [opened, setOpened] = useState<WorldId[]>([]);
  const toggle = (o: WorldId) => setOpened((now) => (now.includes(o) ? now.filter((x) => x !== o) : [...now, o]));
  let at = n + signatures.length + own.length + classics.length + shots.length;

  return (
    <div className={`wmenu wmenu-${id}`}>
      <article className="wm-card" aria-label={`${pick(w.bar)} · ${head.kicker.en}`}>
        <span className="wm-corner tl" aria-hidden />
        <span className="wm-corner tr" aria-hidden />
        <span className="wm-corner bl" aria-hidden />
        <span className="wm-corner br" aria-hidden />
        <header className="wm-head">
          <span className="wm-emblem" aria-hidden />
          <p className="wm-kicker" lang={nameLang(head.kicker)}>
            {pick(head.kicker)}
          </p>
          <h1 className="wm-title" lang={nameLang(w.bar)}>
            {pick(w.bar)}
          </h1>
          <p className="wm-greeting">{pick(w.greeting)}</p>
        </header>
        <div className="wm-body">
          {season && n > 0 && <Section title={pick(season.name)} ja={season.ja} list={seasonal} world={id} />}
          <Section title={pick(w.collection)} ja={JA_SECTION.signature} list={signatures} world={id} offset={n} />
          {own.length > 0 && <Section title={t("creations")} ja={JA_SECTION.own} list={own} world={id} offset={n + signatures.length} />}
          <Section title={t("classics")} ja={JA_SECTION.classics} list={classics} world={id} offset={n + signatures.length + own.length} />
          {shots.length > 0 && <Section title={t("shots")} ja={JA_SECTION.shots} list={shots} world={id} offset={n + signatures.length + own.length + classics.length} />}
          <section className="wm-section wm-guests">
            <h2 className="wm-section-title">
              {id === "sakura" && (
                <span className="wm-ja" lang="ja">
                  {JA_SECTION.guests}
                </span>
              )}
              <span>{t("guestBars")}</span>
            </h2>
            <div className="wm-guest-list">
              <p className="wm-guests-sub">{t("guestBarsSub")}</p>
              {guests.map(({ o, list: theirs }) => {
                const offset = at;
                at += theirs.length;
                return <Guest key={o.id} from={o} list={theirs} world={id} offset={offset} open={opened.includes(o.id)} onToggle={() => toggle(o.id)} />;
              })}
            </div>
          </section>
        </div>
        <footer className="wm-foot">
          {id === "sakura" && (
            <span className="wm-hanko" aria-hidden>
              花見
            </span>
          )}
          <p>{pick(head.foot)}</p>
        </footer>
      </article>
      <div className="row-gap">
        <button className="btn ghost" onClick={onShowAll}>
          {t("allRecipes")} →
        </button>
      </div>
    </div>
  );
}
