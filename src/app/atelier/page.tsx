"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BalanceGauge } from "@/components/BalanceGauge";
import { Bottle } from "@/components/Bottle";
import { formatAmount } from "@/components/CocktailCard";
import { FlavorRadar } from "@/components/FlavorRadar";
import { GarnishIcon, GlassArt } from "@/components/GlassArt";
import { Ornament } from "@/components/Ornament";
import { COCKTAILS, GARNISHES, ROOTS } from "@/core/data/cocktails";
import { isClassic, otherWorlds, signaturesOf } from "@/lib/catalog";
import { SEASONS } from "@/lib/seasons";
import { CATEGORY_LABEL, INGREDIENTS, ingredientById } from "@/core/data/ingredients";
import { worldById } from "@/core/data/worlds";
import { analyse } from "@/core/balance";
import { usePrefs } from "@/lib/prefs";
import type { Cocktail, Glass, Ice, IngredientCategory, Method, Part, Root } from "@/core/types";
import { GLASS_LABEL, ICE_LABEL, SPECIAL_VESSELS, WORLD_VESSELS, nameLang } from "@/lib/ui";
import { pour } from "@/core/zero";
import { secretFor, weekId } from "@/lib/secret";
import { useToday } from "@/lib/useToday";
import { drawCocktail } from "@/lib/randomizer";
import { glassGeometry } from "@/core/components/glassSvg";
import type { Ingredient } from "@/core/types";
import { Echo } from "@/components/Echo";

const METHODS: Method[] = ["shake", "dryshake", "stir", "build", "swizzle", "blend"];
const METHOD_LABEL: Record<Method, { tr: string; en: string }> = {
  shake: { tr: "Çalkala", en: "Shake" },
  dryshake: { tr: "Dry shake (köpük)", en: "Dry shake (foam)" },
  stir: { tr: "Karıştır", en: "Stir" },
  build: { tr: "Bardakta", en: "Build" },
  swizzle: { tr: "Swizzle", en: "Swizzle" },
  blend: { tr: "Blender", en: "Blend" },
  layer: { tr: "Katmanlı", en: "Layered" },
};
const CATS = Object.keys(CATEGORY_LABEL) as IngredientCategory[];
const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
const GARNISH_KEYS = Object.keys(GARNISHES).filter((g) => g !== "none");

export default function AtelierPage() {
  const { pick, t, lang, world, set, creations, zero, stamp, secrets, sealSecret, bar } = usePrefs();
  const week = weekId(useToday());
  const secret = secretFor(week);
  const secretOpen = !secrets?.[week];
  const w = worldById(world ?? "maison");
  const router = useRouter();
  const [name, setName] = useState("");
  const [parts, setParts] = useState<Part[]>([]);
  const [method, setMethod] = useState<Method>("shake");
  const [glass, setGlass] = useState<Glass>((WORLD_VESSELS[world ?? "maison"]?.[0] as Glass) ?? "coupe");
  const [ice, setIce] = useState<Ice>("none");
  const [garnish, setGarnish] = useState("lemon-twist");
  const [root, setRoot] = useState<Root>("daiquiri");
  const [parent, setParent] = useState<string | undefined>();
  const [shelf, setShelf] = useState<IngredientCategory | "zero">(zero ? "zero" : "spirit");
  // arriving from the secret envelope: open the shelf it stands on
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("secret")) setShelf(secretFor(weekId()).category);
  }, []);

  const a = useMemo(() => analyse(parts, method), [parts, method]);
  // a guest drink can arrive in another world's vessel (0.5): it then stands with this world's own
  const homeVessels = WORLD_VESSELS[w.id] as Glass[];
  const ownVessels = SPECIAL_VESSELS.includes(glass) && !homeVessels.includes(glass) ? [...homeVessels, glass] : homeVessels;
  const classic = (Object.keys(GLASS_LABEL) as Glass[]).filter((g) => !SPECIAL_VESSELS.includes(g) && !ownVessels.includes(g));
  const inRecipe = new Set(parts.map((p) => p.id));

  // the bottle that is pouring into the glass right now (a queue, so a draw pours one by one)
  const [pours, setPours] = useState<{ key: number; id: string }[]>([]);
  const pourKey = useRef(0);
  const pourInto = (ids: string[]) => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    setPours((q) => [...q, ...ids.slice(0, 6).map((id) => ({ key: ++pourKey.current, id }))]);
  };
  useEffect(() => {
    if (!pours.length) return;
    const timer = setTimeout(() => setPours((q) => q.slice(1)), pours.length > 1 ? 760 : 1250);
    return () => clearTimeout(timer);
  }, [pours]);

  const toggleBottle = (id: string) => {
    if (inRecipe.has(id)) {
      setParts(parts.filter((p) => p.id !== id));
      return;
    }
    const ing = ingredientById(id)!;
    const ml = ing.category === "bitters" ? 2 : ing.category === "spirit" ? 45 : ing.category === "mixer" ? 60 : 20;
    setParts([...parts, { id, ml }]);
    pourInto([id]);
  };

  // "Şansına": a random cocktail that still balances
  const [rolling, setRolling] = useState(false);
  const roll = () => {
    const d = drawCocktail(w.id, bar, zero);
    setRolling(true);
    setTimeout(() => setRolling(false), 700);
    setParts(d.parts);
    setMethod(d.method);
    setGlass(d.glass);
    setIce(d.ice);
    setGarnish(d.garnish);
    setRoot(d.root);
    setParent(undefined);
    setName(pick(d.name));
    pourInto(d.parts.map((p) => p.id));
  };

  const startFrom = (id: string) => {
    const c = COCKTAILS.find((x) => x.id === id);
    if (!c) return;
    setParts(pour(c, zero).parts.map(({ id, ml, top }) => ({ id, ml, ...(top ? { top } : {}) })));
    setMethod(c.method);
    setGlass(c.glass);
    setIce(c.ice);
    setGarnish(c.garnish);
    setRoot(c.root);
    setParent(c.id);
    setName(lang === "tr" ? `${pick(c.name)} · benim yorumum` : `${pick(c.name)} · my twist`);
  };

  const save = () => {
    if (!parts.length) return;
    const c: Cocktail = {
      id: `my-${Date.now().toString(36)}`,
      name: { tr: name || "İsimsiz İmza", en: name || "Untitled Signature" },
      world: w.id,
      root,
      parent,
      origin: w.bar,
      glass,
      ice,
      method,
      garnish,
      parts,
      story: { tr: `Senin ellerinle, ${w.bar.tr} tezgâhında yaratıldı.`, en: `Created by your hand at the counter of ${w.bar.en}.` },
      moods: [],
      author: "me",
    };
    set({ creations: [...creations, c] });
    stamp(w.id, "master");
    if (parts.some((p) => p.id === secret.id)) sealSecret(week, secret.id);
    router.push(`/cocktails/${c.id}`);
  };

  const tipText =
    a.tip?.kind === "add-acid" ? t("tipAcid", { ml: a.tip.ml ?? 0 })
    : a.tip?.kind === "add-sugar" ? t("tipSugar", { ml: a.tip.ml ?? 0 })
    : a.tip?.kind === "strong" ? t("tipStrong")
    : a.tip?.kind === "weak" ? t("tipWeak")
    : t("tipOk");

  return (
    <>
      {/* ───── bar sign + bartender */}
      <header className="bar-sign">
        <div className="sign-board">
          <span className="sign-bulbs" aria-hidden />
          <span className="eyebrow">{t("nav_atelier")}</span>
          <h1 lang={w.id === "anatolia" ? "tr" : "en"}>{pick(w.bar)}</h1>
          <Echo text={pick(w.bar)} />
        </div>
        <p className="greeting">“{pick(w.greeting)}”</p>
      </header>

      {/* ───── back bar with the bottle shelf, counter with the glass and the scale */}
      <section className="bar-scene">
        <div className="backbar">
          <div className="shelf-tabs chips">
            {CATS.map((c) => (
              <button key={c} className={`chip ${shelf === c ? "on" : ""}`} onClick={() => setShelf(c)}>
                {pick(CATEGORY_LABEL[c])}
              </button>
            ))}
            <button className={`chip ${shelf === "zero" ? "on" : ""}`} onClick={() => setShelf("zero")}>
              {t("zeroShelf")}
            </button>
          </div>
          {secretOpen && (
            <p className="secret-shelf">
              <span aria-hidden>✉</span> {t("secretShelf", { name: pick(secret.name) })}
              {shelf !== secret.category && <button className="link" onClick={() => setShelf(secret.category)}>{t("secretShow")} →</button>}
            </p>
          )}
          <div className="shelves">
            {chunk(INGREDIENTS.filter((i) => (shelf === "zero" ? i.zero : i.category === shelf && !i.zero)), 10).map((row, r) => (
              <div key={r} className="shelf-row">
                <div className="shelf-bottles">
                  {row.map((i) => (
                    <button
                      key={i.id}
                      className={`bottle-btn ${inRecipe.has(i.id) ? "in" : ""} ${i.world === w.id ? "local" : ""} ${secretOpen && i.id === secret.id ? "secret" : ""}`}
                      onClick={() => toggleBottle(i.id)}
                      aria-pressed={inRecipe.has(i.id)}
                      title={pick(i.name)}
                    >
                      <Bottle ing={i} size={64} />
                      <span lang={nameLang(i.name)}>{pick(i.name)}</span>
                    </button>
                  ))}
                </div>
                <div className="plank" aria-hidden>
                  <i className="plank-top" />
                  <i className="plank-front" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="counter">
          <div className="counter-glass">
            {pours[0] && <PourFx key={pours[0].key} ing={ingredientById(pours[0].id)} glass={glass} quick={pours.length > 1} />}
            <GlassArt key={glass + parts.length} glass={glass} color={parts.length ? a.color : "transparent"} opaque={a.opaque} ice={ice} method={method} garnish={garnish} size={170} />
          </div>
          <div className="counter-reflection" aria-hidden>
            <GlassArt key={"r" + glass + parts.length} glass={glass} color={parts.length ? a.color : "transparent"} opaque={a.opaque} ice={ice} method={method} garnish={garnish} size={170} animate={false} />
          </div>
        </div>
      </section>

      <div className="atelier">
        <div className="builder">
          <div className="option-row">
            <label>
              {t("name")}
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="…" />
            </label>
            <button className={`btn ghost dice-btn ${rolling ? "rolling" : ""}`} onClick={roll} title={t("diceHint")}>
              <DiceIcon /> {t("dice")}
            </button>
            <label>
              {t("startFrom")}
              <select className="input" value="" onChange={(e) => startFrom(e.target.value)}>
                <option value="">—</option>
                {/* every recipe can be a starting point (0.5): this bar's own first, then the classics, then the guest bars */}
                {[
                  { key: w.id, label: pick(w.collection), list: signaturesOf(w.id) },
                  { key: "all", label: t("classics"), list: COCKTAILS.filter(isClassic) },
                  ...SEASONS.map((x) => ({ key: x.id, label: pick(x.name), list: COCKTAILS.filter((c) => c.season === x.id) })),
                  ...otherWorlds(w.id).map((o) => ({ key: o.id, label: `${o.name.en} · ${pick(o.collection)}`, list: signaturesOf(o.id) })),
                ].map((g) => (
                  <optgroup key={g.key} label={g.label}>
                    {g.list.map((c) => (
                      <option key={c.id} value={c.id}>{pick(c.name)}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
          </div>

          {parts.length === 0 && <p className="muted empty-pour">{t("emptyAtelier")}</p>}
          {parts.map((p, idx) => {
            const ing = ingredientById(p.id)!;
            const bit = ing.category === "bitters";
            const max = bit ? 8 : 150;
            const min = bit ? 1 : 0;
            return (
              <div key={p.id} className="pour-row">
                <Bottle ing={ing} size={28} />
                <div className="pour-main">
                  <div className="pour-head">
                    <span lang={nameLang(ing.name)}>{pick(ing.name)}</span>
                    <span className="part-ml">{formatAmount(p.ml, lang, p.top, ing.category)}</span>
                  </div>
                  <input
                    type="range"
                    className="themed"
                    min={min}
                    max={max}
                    step={bit ? 1 : 2.5}
                    value={p.ml}
                    style={{ "--pct": `${((p.ml - min) / (max - min)) * 100}%` } as React.CSSProperties}
                    onChange={(e) => setParts(parts.map((x, i) => (i === idx ? { ...x, ml: Number(e.target.value) } : x)))}
                    aria-label={pick(ing.name)}
                  />
                </div>
                <button className="x" onClick={() => setParts(parts.filter((_, i) => i !== idx))} aria-label={t("remove")}>×</button>
              </div>
            );
          })}

          <Ornament />
          <span className="eyebrow">{t("glass")} · {pick(w.name)}</span>
          <div className="glass-picker own">
            {ownVessels.map((g) => (
              <button key={g} className={`pick ${glass === g ? "on" : ""}`} onClick={() => setGlass(g)} aria-pressed={glass === g}>
                <GlassArt glass={g} color={parts.length ? a.color : "transparent"} size={52} animate={false} />
                <span>{pick(GLASS_LABEL[g])}</span>
              </button>
            ))}
          </div>
          <span className="eyebrow">{t("classics")}</span>
          <div className="glass-picker">
            {classic.map((g) => (
              <button key={g} className={`pick ${glass === g ? "on" : ""}`} onClick={() => setGlass(g)} aria-pressed={glass === g}>
                <GlassArt glass={g} color={parts.length ? a.color : "transparent"} size={44} animate={false} />
                <span>{pick(GLASS_LABEL[g])}</span>
              </button>
            ))}
          </div>

          <span className="eyebrow">{t("garnish")}</span>
          <div className="glass-picker">
            {GARNISH_KEYS.map((g) => (
              <button key={g} className={`pick small ${garnish === g ? "on" : ""}`} onClick={() => setGarnish(g)} aria-pressed={garnish === g} title={pick(GARNISHES[g])}>
                <svg width="34" height="34" viewBox="-20 -26 40 40" aria-hidden>
                  <GarnishIcon kind={g} x={0} y={0} />
                </svg>
                <span>{pick(GARNISHES[g])}</span>
              </button>
            ))}
          </div>

          <div className="option-row">
            <div>
              <span className="eyebrow">{t("method")}</span>
              <div className="chips left">
                {METHODS.map((m) => (
                  <button key={m} className={`chip ${method === m ? "on" : ""}`} onClick={() => setMethod(m)}>{pick(METHOD_LABEL[m])}</button>
                ))}
              </div>
            </div>
            <div>
              <span className="eyebrow">{t("ice")}</span>
              <div className="chips left">
                {(Object.keys(ICE_LABEL) as Ice[]).map((i) => (
                  <button key={i} className={`chip ${ice === i ? "on" : ""}`} onClick={() => setIce(i)}>{pick(ICE_LABEL[i])}</button>
                ))}
              </div>
            </div>
          </div>
          <label className="option-row single">
            <span className="eyebrow">{t("parentFamily")}</span>
            <select className="input" value={root} onChange={(e) => setRoot(e.target.value as Root)}>
              {ROOTS.map((r) => <option key={r.id} value={r.id}>{pick(r.name)}</option>)}
            </select>
          </label>
        </div>

        <aside className="scale-panel">
          <BalanceGauge balance={a.balance} active={parts.length > 0} />
          {parts.length === 0 ? (
            <p className="tip">{t("emptyAtelier")}</p>
          ) : (
            <>
              <span className="badge">
                {a.style === "sour" ? t("styleSour") : a.style === "spirit" ? t("styleSpirit") : t("styleLong")}
              </span>
              <p className="tip">{tipText}</p>
              <div className="stats">
                <div className="stat"><b>{(a.abv * 100).toFixed(1)}%</b><small>{t("finalAbv")}</small></div>
                <div className="stat"><b>{Math.round(a.finalVolume)} ml</b><small>{t("volume")}</small></div>
                <div className="stat"><b>{Math.round(a.dilution * 100)}%</b><small>{t("dilution")}</small></div>
                <div className="stat"><b>{Math.round(a.kcal)}</b><small>{t("calories")}</small></div>
              </div>
              <FlavorRadar profile={a.profile} size={210} />
              <div className="menu-card">
                <span className="eyebrow">{pick(w.bar)}</span>
                <h3 lang="en" style={{ margin: "4px 0" }}>{name || "—"}</h3>
                <p className="muted" style={{ fontSize: ".82rem", margin: 0 }}>
                  {parts.map((p) => pick(ingredientById(p.id)!.name)).join(" · ")}
                </p>
              </div>
              <button className="btn" onClick={save}>{t("saveCreation")}</button>
            </>
          )}
        </aside>
      </div>
    </>
  );
}

const GLASS_PX = 170 / 120; // the counter glass is drawn at 170 px wide

/** A bottle glides in beside the glass, tips, pours a thin stream of its colour and withdraws. */
function PourFx({ ing, glass, quick }: { ing?: Ingredient; glass: Glass; quick: boolean }) {
  if (!ing) return null;
  const g = glassGeometry(glass);
  const tipX = (g.rimX - g.rimW * 0.3) * GLASS_PX;
  const tipY = g.rimY * GLASS_PX - 12;
  // neck of a 52 px bottle tipped 115°: 47 px right of and 22 px below its centre
  const left = tipX - 47 - 26;
  const top = tipY - 22 - 52;
  const fall = Math.max(24, g.top * GLASS_PX - tipY + 8);
  return (
    <div className={`pour-fx ${quick ? "quick" : ""}`} aria-hidden>
      <span className="pour-bottle" style={{ left, top }}>
        <Bottle ing={ing} size={52} />
      </span>
      <i className="pour-stream" style={{ left: tipX - 1.5, top: tipY, height: fall, background: ing.color }} />
    </div>
  );
}

function DiceIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden className="dice-icon">
      <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      {[[8.5, 8.5], [15.5, 8.5], [12, 12], [8.5, 15.5], [15.5, 15.5]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="1.4" fill="currentColor" />
      ))}
    </svg>
  );
}
