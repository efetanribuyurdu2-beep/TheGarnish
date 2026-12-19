"use client";
/**
 * PROTOTYPE ONLY (art direction study, Dec 2026): three home pages per world, chosen with ?proto=A|B|C
 * (remembered for the tab in sessionStorage, `garnish:proto`; ?proto=0 turns it off).
 *   A  koruyucu iyileştirme: today's composition, the logo's slot given to tonight's drink, the action on the first screen
 *   B  editoryal: the world's own printed menu (its strongest object today) becomes the home page
 *   C  mekân: the bar itself, its wall, a shelf with tonight's bottles, the counter and the glass standing on it
 * Every variant shows the same content: the bar, the world's line, the host's invitation, tonight's drink, the menu.
 */
import Link from "next/link";
import { useEffect, useState } from "react";
import { COCKTAILS } from "@/core/data/cocktails";
import { findCocktail } from "@/lib/catalog";
import { worldById } from "@/core/data/worlds";
import { usePrefs } from "@/lib/prefs";
import type { Cocktail, L, WorldId } from "@/core/types";
import { nameLang } from "@/lib/ui";
import { analyse } from "@/core/balance";
import { pour } from "@/core/zero";
import { layersOf } from "@/core/layers";
import { GlassArt } from "@/components/GlassArt";
import { Bottle } from "@/components/Bottle";
import { ingredientById } from "@/core/data/ingredients";
import { HEAD, Item } from "@/components/WorldMenu";
import { GREETING, HOUR_LINE } from "@/lib/daytime";
import { usePhase } from "@/lib/useDaytime";
import { NewYearHome } from "@/components/NewYear";
import { SeasonTeaser } from "@/components/Season";
import { SecretSeal } from "@/components/SecretSeal";
import { daysLeft, weekId } from "@/lib/secret";
import { useToday } from "@/lib/useToday";
import { Icon, type IconId } from "./icons";

export type Proto = "A" | "B" | "C";

export function useProto(): Proto | null {
  const [p, setP] = useState<Proto | null>(null);
  useEffect(() => {
    const v = document.documentElement.dataset.proto;
    if (v === "A" || v === "B" || v === "C") setP(v);
  }, []);
  return p;
}

/** Tonight's drink, the same in A, B and C: a signature whose colour and glass carry the world. */
export const TONIGHT: Record<WorldId, string> = {
  maison: "hanky-panky",
  anatolia: "nar-sumak-sour",
  cosmos: "nebula",
  jazz: "bees-knees",
  sakura: "japanese-highball",
  alchemist: "last-word",
  tiki: "mai-tai",
  boreal: "aurora",
  riviera: "limoncello-spritz",
};

const T: Record<string, L> = {
  tonight: { tr: "Bu akşamın içkisi", en: "Tonight's pour" },
  make: { tr: "Bu içkiyi yap", en: "Make this drink" },
  week: { tr: "Bu hafta", en: "This week" },
  more: { tr: "Barın içi", en: "Around the bar" },
  all: { tr: "Bütün menü", en: "The whole menu" },
  fal: { tr: "Üç soru, bir kart: bu akşamın içkisi onun altında.", en: "Three questions, one card: tonight's drink is under it." },
};

const FEATURES: [string, string, string, IconId][] = [
  ["/cellar", "nav_cellar", "cellarSub", "cellar"],
  ["/atelier", "nav_atelier", "atelierSub", "atelier"],
  ["/bar", "nav_bar", "barSub", "bar"],
  ["/glass-ice", "nav_glass", "glassSub", "glass"],
  ["/lineage", "nav_lineage", "lineageSub", "lineage"],
  ["/concierge", "nav_concierge", "conciergeSub", "concierge"],
  ["/shot", "nav_shot", "shotSub", "shot"],
  ["/ustalik", "nav_mastery", "masterySub", "mastery"],
  ["/book", "nav_book", "bookSub", "book"],
];

function firstSentence(s: string) {
  const m = /^(.+?[.!?])(\s|$)/.exec(s);
  return m ? m[1] : s;
}

function useTonight(id: WorldId) {
  const { zero, pick } = usePrefs();
  const base = findCocktail(TONIGHT[id]) as Cocktail;
  const { c } = pour(base, zero);
  const a = analyse(c.parts, c.method);
  const ings = c.parts
    .filter((p) => p.ml >= 5)
    .slice(0, 4)
    .map((p) => {
      const ing = ingredientById(p.id);
      return ing ? pick(ing.name) : p.id;
    })
    .join(" · ");
  return { base, c, a, ings };
}

function Glass({ c, a, size, animate = true }: { c: Cocktail; a: ReturnType<typeof analyse>; size: number; animate?: boolean }) {
  return <GlassArt glass={c.glass} color={a.color} opaque={a.opaque} ice={c.ice} method={c.method} garnish={c.garnish} layers={layersOf(c)} size={size} animate={animate} />;
}

function Hour({ id }: { id: WorldId }) {
  const { pick } = usePrefs();
  const phase = usePhase();
  return (
    <p className="ph-hour">
      <b>{pick(GREETING[phase])}.</b> {pick(HOUR_LINE[id][phase])}
    </p>
  );
}

function Actions({ tonight }: { tonight: string }) {
  const { t, pick } = usePrefs();
  return (
    <div className="ph-actions">
      <Link href="/cocktails" className="btn ph-go">
        {t("openMenu")} <span aria-hidden>→</span>
      </Link>
      <Link href={`/cocktails/${tonight}?yap=1`} className="btn ghost ph-make">
        {pick(T.make)}
      </Link>
    </div>
  );
}

/* ──────────────────────────────────────────── A: koruyucu */
function HeroA({ id, invite }: { id: WorldId; invite: L }) {
  const { pick } = usePrefs();
  const w = worldById(id);
  const { base, c, a, ings } = useTonight(id);
  return (
    <section className={`hero ph-a ph-a-${id}`}>
      <div className="ph-a-text">
        <p className="ph-a-eyebrow">
          <span className="ph-seal" aria-hidden />
          <span lang={nameLang(w.name)}>{pick(w.name)}</span>
          <span aria-hidden>·</span>
          <span lang={nameLang(w.bar)}>{pick(w.bar)}</span>
        </p>
        <h1>{pick(w.tagline)}</h1>
        <p className="ph-a-intro">{pick(w.intro)}</p>
        <p className="ph-a-invite">{pick(invite)}</p>
        <Actions tonight={base.id} />
        <Hour id={id} />
      </div>
      <Link href={`/cocktails/${base.id}`} className="ph-a-art">
        <span className="ph-a-glass">
          <Glass c={c} a={a} size={220} />
        </span>
        <span className="ph-a-label">
          <small>{pick(T.tonight)}</small>
          <b lang={nameLang(base.name)}>{pick(base.name)}</b>
          <span>{ings}</span>
        </span>
      </Link>
    </section>
  );
}

/* ──────────────────────────────────────────── B: editoryal */
function HeroB({ id, invite }: { id: WorldId; invite: L }) {
  const { pick } = usePrefs();
  const w = worldById(id);
  const { base, c, a } = useTonight(id);
  return (
    <section className={`ph-b ph-b-${id}`}>
      <figure className="ph-b-glass" aria-hidden>
        <Glass c={c} a={a} size={300} />
      </figure>
      <div className={`wmenu wmenu-${id} ph-b-menu`}>
        <article className="wm-card">
          <span className="wm-corner tl" aria-hidden />
          <span className="wm-corner tr" aria-hidden />
          <span className="wm-corner bl" aria-hidden />
          <span className="wm-corner br" aria-hidden />
          <header className="wm-head">
            <span className="wm-emblem" aria-hidden />
            <p className="wm-kicker">
              <span lang={nameLang(w.name)}>{pick(w.name)}</span> · <span lang={nameLang(HEAD[id].kicker)}>{pick(HEAD[id].kicker)}</span>
            </p>
            <h1 className="wm-title" lang={nameLang(w.bar)}>
              {pick(w.bar)}
            </h1>
            <p className="wm-greeting">{pick(w.tagline)}</p>
          </header>
          <div className="wm-body">
            <section className="wm-section ph-b-tonight">
              <h2 className="wm-section-title">
                <span>{pick(T.tonight)}</span>
              </h2>
              <figure className="ph-b-inglass" aria-hidden>
                <Glass c={c} a={a} size={170} />
              </figure>
              <ol className="wm-list">
                <Item c={base} i={0} world={id} />
              </ol>
              <p className="ph-b-story">{firstSentence(pick(base.story))}</p>
            </section>
            <Actions tonight={base.id} />
          </div>
          <footer className="wm-foot">
            <p>{pick(invite)}</p>
          </footer>
        </article>
      </div>
      <Hour id={id} />
    </section>
  );
}

/* ──────────────────────────────────────────── C: mekân */
function HeroC({ id, invite }: { id: WorldId; invite: L }) {
  const { pick } = usePrefs();
  const w = worldById(id);
  const { base, c, a, ings } = useTonight(id);
  // the bottles of tonight's drink, on the shelf behind the bar
  const bottles = c.parts
    .map((p) => ingredientById(p.id))
    .filter((i): i is NonNullable<typeof i> => !!i && ["spirit", "liqueur", "wine", "bitters", "syrup"].includes(i.category))
    .slice(0, 5);
  return (
    <section className={`ph-c ph-c-${id}`}>
      <div className="ph-c-stage">
        <div className="ph-c-sign">
          <span className="ph-c-kicker" lang={nameLang(w.name)}>
            {pick(w.name)}
          </span>
          <h1 lang={nameLang(w.bar)}>{pick(w.bar)}</h1>
        </div>
        <div className="ph-c-shelf" aria-hidden>
          <div className="ph-c-bottles">
            {bottles.map((i) => (
              <Bottle key={i.id} ing={i} size={58} />
            ))}
          </div>
          <div className="plank">
            <i className="plank-top" />
            <i className="plank-front" />
          </div>
        </div>
        <div className="ph-c-counter">
          <Link href={`/cocktails/${base.id}`} className="ph-c-glass" aria-label={pick(base.name)}>
            <Glass c={c} a={a} size={230} />
          </Link>
          <span className="ph-c-contact" aria-hidden />
        </div>
      </div>
      <div className="ph-c-copy">
        <p className="ph-c-tag">{pick(w.tagline)}</p>
        <p className="ph-c-tonight">
          <small>{pick(T.tonight)}</small>
          <Link href={`/cocktails/${base.id}`} lang={nameLang(base.name)}>
            {pick(base.name)}
          </Link>
          <span>{ings}</span>
        </p>
        <p className="ph-c-invite">{pick(invite)}</p>
        <Actions tonight={base.id} />
        <Hour id={id} />
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────── below the first screen */
function Week({ id }: { id: WorldId }) {
  const { t, pick, secrets } = usePrefs();
  const today = useToday();
  const week = weekId(today);
  return (
    <section className="ph-week" aria-label={pick(T.week)}>
      <Link href="/secret" className="ph-week-row">
        <SecretSeal week={week} world={id} size={48} uid="ph" />
        <span>
          <b>{t("nav_secret")}</b>
          <small>
            {secrets?.[week] ? t("secretDone") : t("secretTeaser")} · {t(daysLeft(today) === 1 ? "secretLastDay" : "secretDays", { n: daysLeft(today) })}
          </small>
        </span>
        <span aria-hidden>→</span>
      </Link>
      <Link href="/fal" className="ph-week-row">
        <Icon id="fal" size={40} />
        <span>
          <b>{t("nav_fal")}</b>
          <small>{pick(T.fal)}</small>
        </span>
        <span aria-hidden>→</span>
      </Link>
    </section>
  );
}

function Features() {
  const { t, pick } = usePrefs();
  return (
    <section className="ph-features" aria-label={pick(T.more)}>
      <h2 className="ph-h2">{pick(T.more)}</h2>
      <ul>
        {FEATURES.map(([href, title, sub, icon]) => (
          <li key={href}>
            <Link href={href}>
              <Icon id={icon} size={26} />
              <span>
                <b>{t(title as never)}</b>
                <small>{t(sub as never, { n: 53 })}</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CollectionB({ id }: { id: WorldId }) {
  const { pick } = usePrefs();
  const w = worldById(id);
  const sig = COCKTAILS.filter((c) => c.world === id);
  return (
    <section className={`wmenu wmenu-${id} ph-b-list`}>
      <article className="wm-card">
        <div className="wm-body">
          <section className="wm-section">
            <h2 className="wm-section-title">
              <span>{pick(w.collection)}</span>
            </h2>
            <ol className="wm-list">
              {sig.map((c, i) => (
                <Item key={c.id} c={c} i={i} world={id} />
              ))}
            </ol>
          </section>
        </div>
      </article>
      <Link href="/cocktails" className="btn ghost">
        {pick(T.all)} →
      </Link>
    </section>
  );
}

function CollectionC({ id }: { id: WorldId }) {
  const { pick, zero } = usePrefs();
  const w = worldById(id);
  const sig = COCKTAILS.filter((c) => c.world === id);
  return (
    <section className="ph-c-list" aria-label={pick(w.collection)}>
      <h2 className="ph-h2">{pick(w.collection)}</h2>
      <div className="ph-c-rail">
        {sig.map((s) => {
          const { c } = pour(s, zero);
          const a = analyse(c.parts, c.method);
          return (
            <Link key={s.id} href={`/cocktails/${s.id}`} className="ph-c-item">
              <span className="ph-c-item-glass">
                <Glass c={c} a={a} size={96} animate={false} />
              </span>
              <b lang={nameLang(s.name)}>{pick(s.name)}</b>
            </Link>
          );
        })}
      </div>
      <div className="plank ph-c-railplank" aria-hidden>
        <i className="plank-top" />
        <i className="plank-front" />
      </div>
    </section>
  );
}

export function ProtoHome({ v, invite }: { v: "B" | "C"; invite: Record<WorldId, L> }) {
  const { world } = usePrefs();
  const id = world ?? "maison";
  return (
    <div className={`ph ph-${v}`}>
      {v === "B" ? <HeroB id={id} invite={invite[id]} /> : <HeroC id={id} invite={invite[id]} />}
      <NewYearHome />
      <SeasonTeaser />
      <Week id={id} />
      {v === "B" ? <CollectionB id={id} /> : <CollectionC id={id} />}
      <Features />
    </div>
  );
}

export { HeroA, Features as ProtoFeatures };
