"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BalanceGauge } from "@/components/BalanceGauge";
import { Bottle } from "@/components/Bottle";
import { formatAmount } from "@/components/CocktailCard";
import { FlavorRadar } from "@/components/FlavorRadar";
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
import { glassUrl } from "@/lib/stage/assets";
import { labScene } from "@/lib/stage/scenes";
import { useBench } from "@/lib/stage/useBench";
import { useScene } from "@/lib/stage/useScene";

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
const FIZZ = new Set(["soda", "tonic", "ginger-beer", "ginger-ale", "cola", "lemonade", "pink-tonic", "kombucha", "kvass", "champagne", "prosecco", "sparkling-rose", "zero-sparkling"]);
const FOAM = new Set(["egg-white", "aquafaba"]);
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

  // the glass on the bar follows the recipe; the bottle in hand stands beside it and pours (src/lib/stage/bench.ts)
  const [front, setFront] = useState<string | null>(null);
  const vol = parts.reduce((n, p) => n + (ingredientById(p.id)?.category === "bitters" ? 0.5 : p.ml), 0);
  const bench = useBench({
    glass,
    ice,
    garnish,
    color: parts.length ? a.color : "#f4f0e6",
    opaque: a.opaque,
    fizz: parts.some((p) => FIZZ.has(p.id)),
    foam: parts.some((p) => FOAM.has(p.id)),
    vol,
  });
  useScene(() => labScene(parts.map((p) => p.id), w.id, front), `${w.id}|${front}|${parts.map((p) => p.id).join()}`);
  const line = useRef(Promise.resolve());
  const pourInto = (id: string, ml: number) => {
    if (!bench) return;
    line.current = line.current.then(async () => {
      await bench.pour(`b-${id}`, ml);
    });
  };
  const put = (id: string, ml: number) => {
    setParts((now) => (now.some((p) => p.id === id) ? now.map((p) => (p.id === id ? { ...p, ml: p.ml + ml } : p)) : [...now, { id, ml }]));
    setFront(id);
    pourInto(id, ml);
  };
  const toggleBottle = (id: string) => {
    if (inRecipe.has(id)) {
      setParts(parts.filter((p) => p.id !== id));
      if (front === id) setFront(null);
      return;
    }
    const ing = ingredientById(id)!;
    put(id, ing.category === "bitters" ? 2 : ing.category === "spirit" ? 45 : ing.category === "mixer" ? 60 : 20);
  };
  // hold to pour: as much as the hand wants
  const held = useRef(false);
  const [flow, setFlow] = useState<number | null>(null);
  const hold = async () => {
    const id = front;
    const now = parts.find((p) => p.id === id);
    if (!bench || !id || !now || held.current) return;
    held.current = true;
    let got = 0;
    setFlow(now.ml);
    await bench.pour(`b-${id}`, 1, (d) => setFlow(now.ml + (got += d)), () => held.current && now.ml + got < 150);
    held.current = false;
    setFlow(null);
    setParts((all) => all.map((p) => (p.id === id ? { ...p, ml: Math.min(150, Math.round((now.ml + got) / 2.5) * 2.5) } : p)));
  };
  useEffect(() => {
    const up = () => (held.current = false);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("keyup", up);
    };
  }, []);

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
    setFront(null);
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
    setFront(null);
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

  const fix = a.tip?.ml ? (a.tip.kind === "add-acid" ? "lemon" : a.tip.kind === "add-sugar" ? "simple" : null) : null;
  const inHand = front ? ingredientById(front) : null;
  const bottles = INGREDIENTS.filter((i) => (shelf === "zero" ? i.zero : i.category === shelf && !i.zero));

  return (
    <div className="lab">
      <header className="lab-head">
        <h1 lang={w.id === "anatolia" ? "tr" : "en"}>{pick(w.bar)}</h1>
        <p>{pick(w.greeting)}</p>
      </header>

      {/* what is in the glass now, and the bottle in hand */}
      <div className="lab-now">
        <p className="lab-read" role="status">
          {parts.length ? (
            <>
              <b>{a.style === "sour" ? t("styleSour") : a.style === "spirit" ? t("styleSpirit") : t("styleLong")}</b>
              <span>{Math.round(a.abv * 100)}%</span>
              <span>{Math.round(a.finalVolume)} ml</span>
            </>
          ) : (
            t("emptyAtelier")
          )}
        </p>
        {inHand && inHand.category !== "bitters" && (
          <button
            className="btn lab-pour"
            onPointerDown={(e) => {
              e.preventDefault();
              void hold();
            }}
            onKeyDown={(e) => {
              if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                e.preventDefault();
                void hold();
              }
            }}
            onContextMenu={(e) => e.preventDefault()}
          >
            {flow === null ? (lang === "tr" ? "Basılı tut, dök" : "Hold to pour") : `${Math.round(flow)} ml`}
          </button>
        )}
      </div>

      {/* the bar's own shelf */}
      <section className="lab-shelf">
        <div className="chips" role="group" aria-label={t("nav_cellar")}>
          {CATS.map((c) => (
            <button key={c} className={`chip ${shelf === c ? "on" : ""}`} onClick={() => setShelf(c)} aria-pressed={shelf === c}>
              {pick(CATEGORY_LABEL[c])}
            </button>
          ))}
          <button className={`chip ${shelf === "zero" ? "on" : ""}`} onClick={() => setShelf("zero")} aria-pressed={shelf === "zero"}>
            {t("zeroShelf")}
          </button>
        </div>
        {secretOpen && (
          <p className="secret-shelf">
            {t("secretShelf", { name: pick(secret.name) })}
            {shelf !== secret.category && <button className="link" onClick={() => setShelf(secret.category)}>{t("secretShow")}</button>}
          </p>
        )}
        <div className="lab-bottles" key={shelf}>
          {bottles.map((i) => (
            <button key={i.id} className={`lab-bottle ${secretOpen && i.id === secret.id ? "secret" : ""}`} onClick={() => toggleBottle(i.id)} aria-pressed={inRecipe.has(i.id)}>
              <Bottle ing={i} size={62} />
              <span lang={nameLang(i.name)}>{pick(i.name)}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="atelier">
        <div className="builder">
          {parts.map((p, idx) => {
            const ing = ingredientById(p.id)!;
            const bit = ing.category === "bitters";
            const max = bit ? 8 : 150;
            const min = bit ? 1 : 0;
            return (
              <div key={p.id} className="pour-row">
                <Bottle ing={ing} size={30} />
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


          <div className="lab-pick">
            <h2>{t("glass")}</h2>
            <div className="picks">
              {[...ownVessels, ...classic].map((g) => (
                <button key={g} className="pick3" onClick={() => setGlass(g)} aria-pressed={glass === g}>
                  <img src={glassUrl(`${g}-shell`)} alt="" loading="lazy" width={64} height={93} />
                  <span>{pick(GLASS_LABEL[g])}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="lab-pick">
            <h2>{t("ice")}</h2>
            <div className="picks">
              {(Object.keys(ICE_LABEL) as Ice[]).map((i) => (
                <button key={i} className="pick3 ice" onClick={() => setIce(i)} aria-pressed={ice === i}>
                  {i === "none" ? <i aria-hidden /> : <img src={glassUrl(`i-${i}`)} alt="" loading="lazy" width={72} height={80} />}
                  <span>{pick(ICE_LABEL[i])}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="lab-pick">
            <h2>{t("garnish")}</h2>
            <div className="picks">
              {["none", ...GARNISH_KEYS].map((g) => (
                <button key={g} className="pick3 gar" onClick={() => setGarnish(g)} aria-pressed={garnish === g}>
                  {g === "none" ? <i aria-hidden /> : <img src={glassUrl(`g-${g}`)} alt="" loading="lazy" width={96} height={84} />}
                  <span>{pick(GARNISHES[g])}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="option-row">
            <div>
              <h2>{t("method")}</h2>
              <div className="chips">
                {METHODS.map((m) => (
                  <button key={m} className={`chip ${method === m ? "on" : ""}`} onClick={() => setMethod(m)}>{pick(METHOD_LABEL[m])}</button>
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
          <div className="option-row">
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
            <button className={`btn ghost dice-btn ${rolling ? "rolling" : ""}`} onClick={roll} title={t("diceHint")}>
              <DiceIcon /> {t("dice")}
            </button>
          </div>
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
              <p className="tip">
                {tipText}
                {fix && (
                  <button className="link" onClick={() => put(fix, a.tip!.ml!)}>
                    {lang === "tr" ? "Ekle" : "Add it"}
                  </button>
                )}
              </p>
              <div className="stats">
                <div className="stat"><b>{(a.abv * 100).toFixed(1)}%</b><small>{t("finalAbv")}</small></div>
                <div className="stat"><b>{Math.round(a.finalVolume)} ml</b><small>{t("volume")}</small></div>
                <div className="stat"><b>{Math.round(a.dilution * 100)}%</b><small>{t("dilution")}</small></div>
                <div className="stat"><b>{Math.round(a.kcal)}</b><small>{t("calories")}</small></div>
              </div>
              <FlavorRadar profile={a.profile} size={210} />
              <label className="lab-name">
                {t("name")}
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={lang === "tr" ? "İsimsiz İmza" : "Untitled Signature"} />
              </label>
              <button className="btn" onClick={save}>{t("saveCreation")}</button>
            </>
          )}
        </aside>
      </div>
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
