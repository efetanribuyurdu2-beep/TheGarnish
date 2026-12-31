"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { usePrefs } from "@/lib/prefs";
import { COCKTAILS } from "@/core/data/cocktails";
import { ingredientById } from "@/core/data/ingredients";
import { analyse } from "@/core/balance";
import { canLayer, planLayers, type Hold } from "@/core/layers";
import { isZeroCocktail } from "@/core/zero";
import type { L } from "@/core/types";
import { isShot } from "@/lib/catalog";
import { searchIngredients } from "@/lib/search";
import { nameLang, fitWord } from "@/lib/ui";
import { inUnit, pct } from "@/lib/units";
import { CocktailCard } from "@/components/CocktailCard";
import { GlassArt } from "@/components/GlassArt";
import { Echo } from "@/components/Echo";
import { vesselScene } from "@/lib/stage/scenes";
import { useScene } from "@/lib/stage/useScene";

const l = (tr: string, en: string): L => ({ tr, en });

const T = {
  slow: l(
    "Shot bir yarış değil: küçük bir kadeh, iki üç yudumda tadılır. Yanına bir bardak su; her birinin alkolsüz hâli de var (0%).",
    "A shot is not a race: a small glass, tasted in two or three sips. A glass of water beside it; every one has an alcohol-free version too (0%).",
  ),
  layered: l("Katmanlılar", "Layered"),
  layeredSub: l("En ağırı dipte, sonrakiler kaşığın sırtından.", "The heaviest at the bottom, the rest over the back of a spoon."),
  shaken: l("Çalkalananlar", "Shaken"),
  shakenSub: l("Buzla çalkalanır, soğuk bir shot bardağına süzülür; biri sıcak.", "Shaken with ice and strained into a cold shot glass; one is hot."),
  free: l("Alkolsüz", "Alcohol-free"),
  freeSub: l("Aynı küçük kadeh, içinde alkol yok.", "The same small glass, with no alcohol in it."),
  calc: l("Katman hesaplayıcı", "Layer calculator"),
  calcSub: l(
    "Şişeleri seç, miktarı yaz: hangisinin dibe, hangisinin üste gideceğini ve katmanların durup durmayacağını söyleyelim.",
    "Pick the bottles and the amounts: we tell you which goes to the bottom, which on top, and whether the layers will hold.",
  ),
  start: l("Başlangıç", "Start from"),
  empty: l("Boşalt", "Clear"),
  add: l("Şişe ekle", "Add a bottle"),
  addPh: l("Likör, şurup, meyve suyu, krema…", "Liqueur, syrup, juice, cream…"),
  none: l("Katman olabilecek bir şey bulunamadı.", "Nothing that can be a layer."),
  full: l("Altı katman bir shot bardağının sınırı.", "Six layers is as many as a shot glass takes."),
  pickTwo: l("Katman için en az iki şişe seç.", "Pick at least two bottles to layer."),
  order: l("Dökme sırası", "The pour order"),
  bottom: l("dip", "bottom"),
  top: l("üst", "top"),
  remove: l("Çıkar", "Remove"),
  less: l("Azalt", "Less"),
  more: l("Artır", "More"),
  reordered: l("Yazdığın sırayı ağırlığa göre düzelttik.", "We put your order right by weight."),
  density: l("g/ml", "g/ml"),
  total: l("Toplam", "Total"),
  tooMuch: l("Bir shot bardağı yaklaşık 60 ml alır; bu biraz fazla.", "A shot glass holds about 60 ml; this is a little much."),
  model: l(
    "Yoğunluk, alkolden (hafifletir) ve şekerden (ağırlaştırır) tahmin edilir; krema ve krem likörler ölçülmüş değerle. Sayılar birkaç binde yanılabilir: soğuk şişeler, ince bir akış ve sabır katmanı korur.",
    "Density is estimated from the alcohol (lighter) and the sugar (heavier); cream and cream liqueurs carry a measured value. The numbers can be a few thousandths off: cold bottles, a thin stream and patience keep a layer.",
  ),
};

const HOLD: Record<Hold, { word: L; line: L; mark: string }> = {
  easy: { word: l("Kolay", "Easy"), line: l("Yavaşça dök, kendiliğinden durur.", "Pour gently and it stays."), mark: "●●●" },
  spoon: { word: l("Kaşıkla", "With a spoon"), line: l("Bar kaşığının sırtından, ince bir iple dök.", "Pour over the back of a bar spoon, in a thin thread."), mark: "●●○" },
  risky: { word: l("Riskli", "Risky"), line: l("Kaşık, soğuk şişeler ve biraz şans ister.", "A spoon, cold bottles and some luck."), mark: "●○○" },
  mixes: { word: l("Karışır", "Mixes"), line: l("İkisi neredeyse aynı ağırlıkta: katman olmaz.", "The two weigh nearly the same: no layer."), mark: "○○○" },
};

const VERDICT: Record<Hold, L> = {
  easy: l("Bu shot rahatça katman tutar.", "This shot layers easily."),
  spoon: l("Katmanlar tutar; kaşıkla, acele etmeden.", "The layers hold: with a spoon, unhurried."),
  risky: l("Tutabilir, ama bir sınır ince: o katmanı en yavaş dök.", "It can hold, but one boundary is fine: pour that layer slowest."),
  mixes: l("Bu sırayla katman olmaz: aynı ağırlıktaki ikisinden birini değiştir.", "This will not layer: change one of the two that weigh the same."),
};

const WARN: Record<"curdle" | "fizz" | "not-a-layer", L> = {
  curdle: l("Krema ekşiyle buluşunca keser: limonlu bir şeyi kremalı bir katmanla yan yana koyma.", "Cream curdles when it meets something sour: keep citrus away from a creamy layer."),
  fizz: l("Köpüklü bir şey kabarcıklarıyla katmanları karıştırır; katman sayılmadı.", "Something sparkling stirs the layers with its bubbles; it was not counted as a layer."),
  "not-a-layer": l("Köpük, yumurta akı ya da yaprak katman olmaz; dışarıda bırakıldı.", "A foam, an egg white or a leaf is no layer; it was left out."),
};

type Line = { id: string; ml: number };
const PRESETS: { name: L; lines: Line[] }[] = [
  { name: l("B-52", "B-52"), lines: [{ id: "coffee-liqueur", ml: 15 }, { id: "baileys", ml: 15 }, { id: "cointreau", ml: 15 }] },
  { name: l("Pousse-Café", "Pousse-Café"), lines: [{ id: "grenadine", ml: 8 }, { id: "creme-de-cassis", ml: 8 }, { id: "creme-de-menthe", ml: 8 }, { id: "galliano", ml: 8 }, { id: "cointreau", ml: 8 }, { id: "cognac", ml: 8 }] },
  { name: l("Mavi Saat 0%", "Blue Hour 0%"), lines: [{ id: "grenadine", ml: 10 }, { id: "orange", ml: 15 }, { id: "butterfly-pea", ml: 15 }] },
];
const MAX_LAYERS = 6;
const STEP = 5;

function LayerCalc() {
  const { pick, unit, lang } = usePrefs();
  const [lines, setLines] = useState<Line[]>(PRESETS[0].lines);
  const [q, setQ] = useState("");
  const found = useMemo(() => searchIngredients(q, 40).filter((i) => canLayer(i.id) && i.category !== "bitters" && !lines.some((x) => x.id === i.id)).slice(0, 8), [q, lines]);
  const plan = useMemo(() => planLayers(lines), [lines]);
  const a = useMemo(() => analyse(lines, "layer"), [lines]);
  const layers = plan.order.map((x) => ({ color: ingredientById(x.id)!.color, ml: x.ml }));
  const full = lines.length >= MAX_LAYERS;
  const add = (id: string) => {
    if (full) return;
    setLines((now) => [...now, { id, ml: 15 }]);
    setQ("");
  };
  const setMl = (id: string, ml: number) => setLines((now) => now.map((x) => (x.id === id ? { ...x, ml: Math.max(STEP, Math.min(30, ml)) } : x)));
  const remove = (id: string) => setLines((now) => now.filter((x) => x.id !== id));
  const name = (id: string) => {
    const i = ingredientById(id);
    return i ? pick(i.name) : id;
  };
  const top = plan.order.length - 1;

  return (
    <div className="lc">
      <div className="lc-build">
        <div className="chips lc-presets" role="group" aria-label={pick(T.start)}>
          <span className="lc-label">{pick(T.start)}</span>
          {PRESETS.map((p) => (
            <button key={p.name.en} className="chip" onClick={() => setLines(p.lines)} lang={nameLang(p.name)}>
              {pick(p.name)}
            </button>
          ))}
          <button className="chip" onClick={() => setLines([])} disabled={!lines.length}>
            {pick(T.empty)}
          </button>
        </div>

        <label className="lc-label" htmlFor="lc-search">
          {pick(T.add)}
        </label>
        <input id="lc-search" className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={pick(T.addPh)} disabled={full} autoComplete="off" />
        {full && <p className="hint">{pick(T.full)}</p>}
        {q.trim() && !full && (
          <ul className="lc-found">
            {found.length ? (
              found.map((i) => (
                <li key={i.id}>
                  <button className="lc-pick" onClick={() => add(i.id)}>
                    <span className="lc-dot" style={{ background: i.color }} aria-hidden />
                    <span lang={nameLang(i.name)}>{pick(i.name)}</span>
                    <span className="lc-plus" aria-hidden>
                      +
                    </span>
                  </button>
                </li>
              ))
            ) : (
              <li className="hint">{pick(T.none)}</li>
            )}
          </ul>
        )}

        {lines.length > 0 && (
          <ul className="lc-lines">
            {lines.map((x) => (
              <li key={x.id}>
                <span className="lc-dot" style={{ background: ingredientById(x.id)?.color }} aria-hidden />
                <span className="lc-name">{name(x.id)}</span>
                <span className="pt-stepper lc-stepper">
                  <button onClick={() => setMl(x.id, x.ml - STEP)} disabled={x.ml <= STEP} aria-label={`${pick(T.less)}: ${name(x.id)}`}>
                    −
                  </button>
                  <output className="lc-ml">{inUnit(x.ml, unit, lang)}</output>
                  <button onClick={() => setMl(x.id, x.ml + STEP)} disabled={x.ml >= 30} aria-label={`${pick(T.more)}: ${name(x.id)}`}>
                    +
                  </button>
                </span>
                <button className="lc-x" onClick={() => remove(x.id)} aria-label={`${pick(T.remove)}: ${name(x.id)}`}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="lc-result" aria-live="polite">
        <div className="lc-glass">
          <GlassArt glass="shot" color={layers.length ? layers[0].color : "transparent"} layers={layers} size={210} animate={false} />
        </div>
        {plan.order.length < 2 ? (
          <p className="hint">{pick(T.pickTwo)}</p>
        ) : (
          <>
            <p className={`lc-verdict hold-${plan.hold}`}>{pick(VERDICT[plan.hold])}</p>
            <h3 className="lc-h">{pick(T.order)}</h3>
            <ol className="lc-order" reversed>
              {[...plan.order].reverse().map((x, k) => {
                const i = top - k;
                const b = i > 0 ? plan.boundaries[i - 1] : undefined;
                return (
                  <li key={x.id}>
                    <div className="lc-layer">
                      <span className="lc-dot" style={{ background: ingredientById(x.id)?.color }} aria-hidden />
                      <span className="lc-name">{name(x.id)}</span>
                      <span className="lc-dens">
                        {x.density.toFixed(3)} {pick(T.density)}
                        {i === 0 ? ` · ${pick(T.bottom)}` : i === top ? ` · ${pick(T.top)}` : ""}
                      </span>
                    </div>
                    {b && (
                      <p className={`lc-hold hold-${b.hold}`}>
                        <span className="lc-mark" aria-hidden>
                          {HOLD[b.hold].mark}
                        </span>
                        <b>{pick(HOLD[b.hold].word)}</b> · {pick(HOLD[b.hold].line)} <span className="lc-diff">Δ {b.difference.toFixed(3)}</span>
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
            {plan.reordered && <p className="hint">{pick(T.reordered)}</p>}
            <p className="lc-total">
              {pick(T.total)}: {inUnit(Math.round(plan.ml), unit, lang)} · ≈{pct(a.abv, lang)}
            </p>
            {plan.ml > 60 && <p className="hint warn">{pick(T.tooMuch)}</p>}
          </>
        )}
        {plan.warnings.map((w) => (
          <p key={w} className="hint warn">
            {pick(WARN[w])}
          </p>
        ))}
      </div>
      <p className="hint lc-model">{pick(T.model)}</p>
    </div>
  );
}

export default function ShotPage() {
  const { t, pick } = usePrefs();
  const shots = COCKTAILS.filter(isShot);
  const free = shots.filter(isZeroCocktail);
  const layered = shots.filter((c) => c.method === "layer" && !isZeroCocktail(c));
  const shaken = shots.filter((c) => c.method !== "layer" && !isZeroCocktail(c));
  const router = useRouter();
  useScene(() => vesselScene(["pousse-cafe", "b-52", "irish-flag"], (id) => router.push(`/cocktails/${id}`)), "shot");
  const group = (title: L, sub: L, list: typeof shots) => (
    <section className="section">
      <h2>{pick(title)}</h2>
      <p className="muted">{pick(sub)}</p>
      <div className="grid">
        {list.map((c) => (
          <CocktailCard key={c.id} c={c} />
        ))}
      </div>
    </section>
  );
  return (
    <>
      <article className="drinkpage shot-page">
      <header className="detail-head">
        <h1 style={fitWord(t("nav_shot"))}>{t("nav_shot")}</h1>
        <Echo text={t("nav_shot")} />
        <p>{t("shotSub")}</p>
      </header>
      <p className="shot-slow">{pick(T.slow)}</p>
      <p><a className="btn" href="#katman">{pick(T.calc)} ↓</a></p>
      </article>
      {group(T.layered, T.layeredSub, layered)}
      <section className="section" id="katman">
        <h2>{pick(T.calc)}</h2>
        <p className="muted">{pick(T.calcSub)}</p>
        <LayerCalc />
      </section>
      {group(T.shaken, T.shakenSub, shaken)}
      {group(T.free, T.freeSub, free)}
    </>
  );
}
