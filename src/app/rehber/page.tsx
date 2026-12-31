"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { COCKTAILS } from "@/core/data/cocktails";
import type { L } from "@/core/types";
import { chill, DISHES, HOUSE, pourById, POURS, type Place, type Pour, type PourKind } from "@/data/pours";
import { usePrefs } from "@/lib/prefs";
import { DRINK, drinkThumb, drinkUrl } from "@/lib/stage/assets";
import { trayScene } from "@/lib/stage/scenes";
import { useScene } from "@/lib/stage/useScene";
import { GLASS_LABEL, nameLang, fitWord } from "@/lib/ui";

const l = (tr: string, en: string): L => ({ tr, en });
const T = {
  table: l("Masada ne var?", "What is on the table?"),
  pick: l("Yemeği seçin, üç kadeh tezgâha gelsin.", "Choose the dish and three glasses come to the bar."),
  wine: l("Şarap", "Wine"),
  beer: l("Bira", "Beer"),
  drink: l("Kokteyl", "Cocktail"),
  zero: l("Alkolsüz", "Alcohol-free"),
  ask: l("Ne istenir", "What to ask for"),
  temp: l("Derece", "Temperature"),
  glass: l("Kadeh", "Glass"),
  serve: l("Nasıl sunulur", "How to serve"),
  drinks: l("Bununla yapılanlar", "Made with it"),
  cool: l("Soğutmak", "Chilling it"),
  room: l("Şişe şu an", "The bottle is now at"),
  model: l("75 cl şarap, 33 cl bira için yaklaşık süreler. Buzluktaki şişeyi unutmayın: donarsa patlar.", "Approximate, for a 75 cl wine or a 33 cl beer. Do not forget a bottle in the freezer: it bursts when it freezes."),
  never: l("bu dereceye inmez", "will not get there"),
  cooler: l("daha serin", "cooler"),
  warmer: l("daha ılık", "warmer"),
};
const CHAPTERS: { kind: PourKind; title: L; sub: L }[] = [
  { kind: "wine", title: T.wine, sub: l("Köpüklüden güçlendirilmişe sekiz stil, Anadolu üzümleri başta.", "Eight styles from sparkling to fortified, Anatolia's grapes first.") },
  { kind: "beer", title: T.beer, sub: l("Altı stil; bardağı da köpüğü de tadının parçası.", "Six styles; the glass and the head are part of the taste.") },
  { kind: "coffee", title: l("Kahve", "Coffee"), sub: l("Dört demleme, kokteylde de fincanda da.", "Four ways to brew, for the cup and for the shaker.") },
];
const PLACE: Record<Place, L> = { ice: l("Buzlu suda", "In ice water"), freezer: l("Buzlukta", "In the freezer"), fridge: l("Buzdolabında", "In the fridge") };
const cocktail = (id: string) => COCKTAILS.find((c) => c.id === id);
const pic = (p: Pour) => `pour-${p.id}`;

export default function GuidePage() {
  const { world, pick, t, lang, zero } = usePrefs();
  const router = useRouter();
  const w = world ?? "maison";
  const house = pourById(HOUSE[w].pour)!;
  const [dish, setDish] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [from, setFrom] = useState(22);

  const d = DISHES.find((x) => x.id === dish);
  const poured = open ? pourById(open)! : house;
  // the bar: the dish's three glasses, or the style being read (at first the house pour) with a drink made from it
  const tray = d
    ? [`pour-${d.wine}`, `pour-${d.beer}`, zero ? d.zero : d.drink]
    : [pic(poured), ...poured.drinks.slice(0, 2)];
  const read = (id: string) => {
    setDish(null);
    setOpen(id);
    // once its lines are open
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  };
  useScene(() => trayScene(w, tray, (id) => (id.startsWith("pour-") ? read(id.slice(5)) : router.push(`/cocktails/${id}`))), `${w}|${tray.join()}`);

  const degrees = (p: Pour) => `${p.temp[0]}–${p.temp[1]} °C`;
  const minutes = (m: number | null) => {
    if (m === null) return pick(T.never);
    const r = m < 60 ? Math.max(1, Math.round(m)) : Math.round(m / 10) * 10;
    if (r < 60) return `≈ ${r} ${lang === "tr" ? "dk" : "min"}`;
    const h = Math.floor(r / 60);
    return `≈ ${h} ${lang === "tr" ? "sa" : "h"}${r % 60 ? ` ${r % 60} ${lang === "tr" ? "dk" : "min"}` : ""}`;
  };
  const line = (label: L, name: L, img: string, action: { href: string } | { read: string }, more?: string) => {
    const inner = (
      <>
        <span className="rh-thumb"><img src={drinkThumb(img)} alt="" loading="lazy" /></span>
        <span>
          <small>{pick(label)}</small>
          <b lang={nameLang(name)}>{pick(name)}</b>
        </span>
        {more && <i>{more}</i>}
      </>
    );
    return <li key={img}>{"href" in action ? <Link href={action.href}>{inner}</Link> : <button type="button" onClick={() => read(action.read)}>{inner}</button>}</li>;
  };

  return (
    <article className="drinkpage rehber">
      <header className="detail-head">
        <h1 style={fitWord(t("nav_guide"))}>{t("nav_guide")}</h1>
        <p>{t("guideSub")}</p>
      </header>
      <p className="rh-host">{pick(HOUSE[w].line)}</p>

      <section>
        <h2 id="masa">{pick(T.table)}</h2>
        <div className="big-picks rh-dishes" role="group" aria-labelledby="masa">
          {DISHES.map((x) => (
            <button key={x.id} type="button" aria-pressed={dish === x.id} onClick={() => setDish(dish === x.id ? null : x.id)}>
              {pick(x.name)}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          {d ? (
            <>
              <p className="rh-why">{pick(d.why)}</p>
              <ul className="rh-three">
                {line(T.wine, pourById(d.wine)!.name, `pour-${d.wine}`, { read: d.wine }, degrees(pourById(d.wine)!))}
                {line(T.beer, pourById(d.beer)!.name, `pour-${d.beer}`, { read: d.beer }, degrees(pourById(d.beer)!))}
                {[zero ? d.zero : d.drink, zero ? d.drink : d.zero].map((id) => line(id === d.zero ? T.zero : T.drink, cocktail(id)!.name, id, { href: `/cocktails/${id}` }))}
              </ul>
            </>
          ) : (
            <p className="muted">{pick(T.pick)}</p>
          )}
        </div>
      </section>

      {CHAPTERS.map((ch) => (
        <section key={ch.kind}>
          <h2>{pick(ch.title)}</h2>
          <p className="muted">{pick(ch.sub)}</p>
          <ul className="rh-list">
            {POURS.filter((p) => p.kind === ch.kind).map((p) => {
              const on = open === p.id;
              const cold = p.kind === "coffee" ? null : chill(p, from);
              return (
                <li key={p.id} id={p.id} className={on ? "on" : ""}>
                  <button type="button" className="rh-row" aria-expanded={on} aria-controls={`${p.id}-more`} onClick={() => (setDish(null), setOpen(on ? null : p.id))}>
                    <span className="rh-thumb"><img src={drinkThumb(pic(p))} alt="" loading="lazy" /></span>
                    <span>
                      <b lang={nameLang(p.name)}>{pick(p.name)}</b>
                      <span className="rh-taste">{pick(p.taste)}</span>
                    </span>
                    <i>{degrees(p)}</i>
                  </button>
                  <div id={`${p.id}-more`} className="rh-more" hidden={!on}>
                    {on && DRINK[pic(p)] && <img className="rh-big" src={drinkUrl(pic(p))} alt="" />}
                    <dl>
                      <dt>{pick(T.ask)}</dt>
                      <dd>{pick(p.ask)}</dd>
                      <dt>{pick(T.glass)}</dt>
                      <dd>{pick(GLASS_LABEL[p.glass])}</dd>
                      <dt>{pick(T.serve)}</dt>
                      <dd>{pick(p.serve)}</dd>
                      {cold && (
                        <>
                          <dt>{pick(T.cool)}</dt>
                          <dd>
                            <span className="rh-from">
                              {pick(T.room)}
                              <button type="button" aria-label={pick(T.cooler)} disabled={from <= 18} onClick={() => setFrom(from - 1)}>−</button>
                              <b>{from} °C</b>
                              <button type="button" aria-label={pick(T.warmer)} disabled={from >= 32} onClick={() => setFrom(from + 1)}>+</button>
                            </span>
                            <span className="rh-cold">
                              {(Object.keys(PLACE) as Place[]).map((k) => (
                                <span key={k}><small>{pick(PLACE[k])}</small>{minutes(cold[k])}</span>
                              ))}
                            </span>
                            <small className="rh-model">{pick(T.model)}</small>
                          </dd>
                        </>
                      )}
                      {p.drinks.length > 0 && (
                        <>
                          <dt>{pick(T.drinks)}</dt>
                          <dd className="rh-links">
                            {p.drinks.map((id) => (
                              <Link key={id} className="link" href={`/cocktails/${id}`} lang={nameLang(cocktail(id)!.name)}>{pick(cocktail(id)!.name)}</Link>
                            ))}
                          </dd>
                        </>
                      )}
                    </dl>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </article>
  );
}
