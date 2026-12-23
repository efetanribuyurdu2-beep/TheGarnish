"use client";

/**
 * Rehberli Yapım (Guided Making, roadmap 1.3): "Yap" on a drink page opens the recipe one step
 * per screen, in large type and the world's display face, with the screen kept awake, a timer
 * for the shake and the stir in the world's sound, the servings scaled (rounds of a full shaker)
 * and each pour drawn on a 30/60 ml jigger. The steps come from src/lib/guide.ts (tested in Node).
 * Opened only by a tap, so nothing here is drawn on the server.
 */
import { MW } from "@/components/Mastery";
import { lessonOf } from "@/lib/mastery";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GlassArt } from "@/components/GlassArt";
import { layersOf } from "@/core/layers";
import { JW, JournalSheet, PenIcon } from "@/components/Journal";
import { GARNISHES } from "@/core/data/cocktails";
import { ingredientById } from "@/core/data/ingredients";
import type { Cocktail, L } from "@/core/types";
import type { analyse } from "@/core/balance";
import { CHEERS, GLASS_PREP, INTO, MAX_SERVINGS, guideSteps, levelFor, measureWords, type JiggerFill, type Measure, type Step } from "@/lib/guide";
import { usePrefs } from "@/lib/prefs";
import { playGuideDone, playGuideTick, playWork } from "@/lib/sfx";
import { cos, sin } from "@/lib/trig";
import { GLASS_LABEL, ICE_LABEL, nameLang } from "@/lib/ui";
import { OZ, cupLabel, inUnit, qty, type Unit } from "@/lib/units";
import { UnitSwitch } from "@/components/UnitSwitch";

const l = (tr: string, en: string): L => ({ tr, en });
const category = (id: string) => ingredientById(id)?.category;

/** What a round is made in, for "a shaker holds two". */
const HOLDS: Record<"shaker" | "mixing" | "blender", L> = {
  shaker: l("Shaker'a", "A shaker"),
  mixing: l("Karıştırma bardağına", "A mixing glass"),
  blender: l("Blendera", "A blender"),
};

/** The guide's own words. */
const W = {
  title: l("Rehberli yapım", "Guided making"),
  close: l("Kapat", "Close"),
  back: l("Geri", "Back"),
  next: l("İleri", "Next"),
  start: l("Başla", "Start"),
  again: l("Bir tane daha", "Make another"),
  recipe: l("Tarife dön", "Back to the recipe"),
  save: l("Kaydet", "Save"),
  saved: l("Kaydedildi", "Saved"),
  written: l("Deftere yazıldı", "In your journal"),
  awake: l("Ekran açık kalıyor", "Screen stays on"),
  prep: l("Hazırlık", "Get ready"),
  servings: l("Kaç kadeh?", "How many?"),
  less: l("Bir kadeh eksik", "One fewer"),
  more: l("Bir kadeh daha", "One more"),
  glasses: l("{n} kadeh", "{n} glasses"),
  glass1: l("1 kadeh", "1 glass"),
  tools: l("Tezgâhta", "On the counter"),
  rounds: l("{v} bir seferde {k} kadeh sığar: {r} turda yapacağız.", "{v} holds {k} at a time: we'll make it in {r} rounds."),
  roundsGlass: l("Her kadeh kendi bardağında yapılır.", "Each drink is made in its own glass."),
  ice: l("Buz", "Ice"),
  iceShaker: l("Shaker'ı üçte ikisine kadar buzla doldur: az buz çabuk erir, içkiyi sulandırır.", "Fill the shaker two-thirds with ice: too little melts fast and waters the drink."),
  iceMixing: l("Karıştırma bardağını üçte ikisine kadar buzla doldur.", "Fill the mixing glass two-thirds with ice."),
  iceBlender: l("Her kadeh için bir bardak kırık buz ekle.", "Add a glassful of crushed ice for each drink."),
  iceGlass: l("Bardağı ağzına kadar buzla doldur: buz ne kadar çoksa içki o kadar yavaş sulanır.", "Fill the glass to the top: the more ice, the slower it melts."),
  icePlace: l("Buzu bardağa yerleştir.", "Set the ice in the glass."),
  inGlass: l("Bardakta", "In the glass"),
  glassWord: l("kadeh", "glass"),
  glassesWord: l("kadeh", "glasses"),
  pourHand: l("Hafifçe bastır: yapraklar ezilmesin, kokusu çıksın.", "Press gently: bruise the leaves, never shred them."),
  pourDash: l("Şişeyi ters çevirip kısa ve kararlı sallayışlarla.", "Turn the bottle over and give it short, firm shakes."),
  pourFirst: l("İlk katman: doğrudan bardağın dibine.", "The first layer: straight into the bottom of the glass."),
  pourLayer: l("{n}. katman: bar kaşığını ters çevir, ucunu bardağın iç duvarına, bir önceki katmanın hemen üstüne daya ve kaşığın sırtından ince bir iple, yavaşça dök.", "Layer {n}: turn a bar spoon over, rest its tip against the inside of the glass just above the last layer and pour slowly over its back in a thin thread."),
  pourTop: l("Yavaşça, en sonda: köpüğü kaçmasın. Yaklaşık {ml}.", "Slowly, last of all, to keep the bubbles. About {ml}."),
  perGlass: l("Her bardağa", "Into each glass"),
  handful: l("Bir avuç", "A handful"),
  dash: l("{n} dash", "{n} dash"),
  dashes: l("{n} dash", "{n} dashes"),
  top: l("Üstünü tamamla", "Top up"),
  timerGo: l("Süreyi başlat", "Start the timer"),
  timerPause: l("Durdur", "Pause"),
  timerAgain: l("Yeniden", "Again"),
  timerDone: l("Tamam", "Done"),
  seconds: l("saniye", "seconds"),
  strain: l("Süz", "Strain"),
  pourOut: l("Bardağa dök", "Pour"),
  strainDouble: l("Yaylı süzgeci shaker'a tut, ince süzgeçten geçirerek dök: buz kırıntısı kalmasın.", "Hold the Hawthorne on the shaker and pour through the fine strainer: no ice chips."),
  strainStir: l("Süzgeci bardağın ağzına tut ve dök.", "Hold the strainer over the mixing glass and pour."),
  strainBlend: l("Bardağa dök; gerekirse kaşıkla yardım et.", "Pour it into the glass; a spoon helps the last of it."),
  overIce: l("Taze buzun üstüne.", "Over fresh ice."),
  overUp: l("Soğuttuğun bardağın suyunu boşalt, buzsuz dök.", "Empty the chilled glass and pour it up, no ice."),
  share: l("{n} bardağa eşit paylaştır.", "Share it evenly between {n} glasses."),
  repeat: l("Bir tur daha", "Another round"),
  repeatText: l("Aynı adımları {r} kez daha yap.", "Make the same steps {r} more times."),
  repeatOnce: l("Aynı adımları bir kez daha yap.", "Make the same steps once more."),
  repeatLast: l("Son tur {n} kadeh için:", "The last round is for {n}:"),
  repeatLast1: l("Son tur tek kadeh için:", "The last round is for one:"),
  repeatShow: l("Adımları baştan göster", "Show the steps again"),
  garnish: l("Garnitür", "Garnish"),
  serve: l("Servis", "Serve"),
  ready: l("{name} hazır.", "{name} is ready."),
  hot: l("Sıcakken, buğusu üstündeyken.", "While it is hot and steaming."),
  cold: l("Hemen, en soğuk anında.", "At once, at its coldest."),
  swipe: l("Kaydır ya da oklara bas", "Swipe or use the arrows"),
};

type A = ReturnType<typeof analyse>;

/** The guide over the page. `c` is the drink as the visitor chose it (the 0% version if so). */
export function GuidedMaking({ c, a, zero = false, servings = 1, onClose }: { c: Cocktail; a: A; zero?: boolean; servings?: number; onClose: () => void }) {
  const { pick, lang, world, favourites, toggleFav, sfx, mastery, unit } = usePrefs();
  const w = world ?? "maison";
  const [n, setN] = useState(Math.min(MAX_SERVINGS, Math.max(1, servings)));
  const [i, setI] = useState(0);
  const [writing, setWriting] = useState(false);
  const [written, setWritten] = useState(false);
  const closeWriting = useCallback((e?: unknown) => {
    setWriting(false);
    if (e) setWritten(true);
  }, []);
  const steps = useMemo(() => guideSteps(c, n, category), [c, n]);
  const step = steps[Math.min(i, steps.length - 1)];
  const box = useRef<HTMLDivElement>(null);
  const say = (x: L, vars?: Record<string, string | number>) => {
    let s = pick(x);
    for (const [k, v] of Object.entries(vars ?? {})) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  };
  const awake = useWakeLock();

  // the guide is a page of its own for the back button: open = a history entry, back = close
  useEffect(() => {
    if (!window.history.state?.guide) window.history.pushState({ guide: true }, "");
    const onPop = () => {
      if (!window.history.state?.guide) onClose();
    };
    window.addEventListener("popstate", onPop);
    const prev = document.activeElement as HTMLElement | null;
    box.current?.focus();
    document.body.classList.add("sheet-open");
    return () => {
      window.removeEventListener("popstate", onPop);
      document.body.classList.remove("sheet-open");
      prev?.focus();
    };
  }, [onClose]);
  const close = useCallback(() => {
    if (window.history.state?.guide) window.history.back();
    else onClose();
  }, [onClose]);

  const go = useCallback((d: number) => setI((x) => Math.max(0, Math.min(steps.length - 1, x + d))), [steps.length]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // the journal's sheet over the guide, or typing in a field: the keys are theirs
      if (document.querySelector(".j-sheet") || (e.target as HTMLElement | null)?.closest?.("input, textarea")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, go]);

  // a swipe across the stage turns the page
  const from = useRef<{ x: number; y: number } | null>(null);
  const down = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button, a, input")) return;
    from.current = { x: e.clientX, y: e.clientY };
  };
  const up = (e: React.PointerEvent) => {
    const f = from.current;
    from.current = null;
    if (!f) return;
    const dx = e.clientX - f.x;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - f.y) * 1.5) go(dx < 0 ? 1 : -1);
  };

  const name = pick(c.name);
  const last = i === steps.length - 1;
  const fav = favourites.includes(c.id);

  return createPortal(
    <div className="guide" role="dialog" aria-modal="true" aria-labelledby="guide-h" tabIndex={-1} ref={box} data-step={step.kind}>
      <div className="guide-top">
        <span className="guide-name" lang={nameLang(c.name)}>{name}</span>
        <span className="guide-count" aria-label={`${i + 1} / ${steps.length}`}>
          {i + 1} <span aria-hidden>/</span> {steps.length}
        </span>
        <button className="guide-close" onClick={close} aria-label={pick(W.close)} title={pick(W.close)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
            <path d="M6 6 L18 18 M18 6 L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <ol className="guide-progress" aria-hidden>
        {steps.map((s, k) => (
          <li key={k} className={k < i ? "done" : k === i ? "now" : ""} />
        ))}
      </ol>

      <div className="guide-stage" key={`${i}-${n}`} onPointerDown={down} onPointerUp={up} aria-live="polite">
        <StepView step={step} c={c} a={a} n={n} setN={setN} say={say} world={w} sfx={sfx} goTo={setI} />
        {last && (
          <div className="guide-end">
            {c.author !== "shared" &&
              (written ? (
                <span className="guide-written">
                  <PenIcon /> {pick(W.written)}
                </span>
              ) : (
                <button className="btn" onClick={() => setWriting(true)} aria-haspopup="dialog">
                  <PenIcon /> {pick(JW.write)}
                </button>
              ))}
            {!c.author && (
              <button className={`btn ${fav ? "" : "ghost"}`} onClick={() => toggleFav(c.id)} aria-pressed={fav}>
                <span aria-hidden>{fav ? "♥" : "♡"}</span> {pick(fav ? W.saved : W.save)}
              </button>
            )}
            <button className="btn ghost" onClick={() => setI(0)}>{pick(W.again)}</button>
            {!written && lessonOf(c.id) && !mastery[c.id] && <p className="guide-mastery">{pick(MW.guideHint)}</p>}
          </div>
        )}
      </div>

      <div className="guide-foot">
        <button className="btn ghost guide-prev" onClick={() => go(-1)} disabled={i === 0}>
          <span aria-hidden>‹</span> {pick(W.back)}
        </button>
        {awake ? (
          <span className="guide-awake" title={pick(W.awake)}>
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
              <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M12 2.5V5 M12 19v2.5 M2.5 12H5 M19 12h2.5 M5.3 5.3l1.8 1.8 M16.9 16.9l1.8 1.8 M5.3 18.7l1.8-1.8 M16.9 7.1l1.8-1.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span>{pick(W.awake)}</span>
          </span>
        ) : (
          <span className="guide-awake hint-only">{pick(W.swipe)}</span>
        )}
        {last ? (
          <button className="btn guide-next" onClick={close}>{pick(W.recipe)}</button>
        ) : (
          <button className="btn guide-next" onClick={() => go(1)}>
            {pick(i === 0 ? W.start : W.next)} <span aria-hidden>›</span>
          </button>
        )}
      </div>
      {writing && <JournalSheet open={{ drink: c, zero, kind: "made", servings: n }} onClose={closeWriting} />}
    </div>,
    document.body,
  );
}

type Say = (x: L, vars?: Record<string, string | number>) => string;

function StepView({ step, c, a, n, setN, say, world, sfx, goTo }: { step: Step; c: Cocktail; a: A; n: number; setN: (n: number) => void; say: Say; world: NonNullable<ReturnType<typeof usePrefs>["world"]>; sfx: boolean; goTo: (i: number) => void }) {
  const { pick, unit, lang } = usePrefs();
  const glass = <GlassArt id={c.id} glass={c.glass} color={a.color} opaque={a.opaque} ice={c.ice} method={c.method} garnish={c.garnish} layers={layersOf(c)} size={150} />;

  switch (step.kind) {
    case "prep": {
      const vessel = HOLDS[c.method === "stir" ? "mixing" : c.method === "blend" ? "blender" : "shaker"];
      return (
        <>
          <span className="eyebrow">{say(W.prep)}</span>
          <h2 id="guide-h">{say(W.servings)}</h2>
          <div className="guide-servings">
            <button className="guide-step-btn" onClick={() => setN(Math.max(1, n - 1))} disabled={n <= 1} aria-label={say(W.less)}>−</button>
            <output className="guide-n" aria-live="polite">
              <b>{n}</b>
              <small>{say(n === 1 ? W.glassWord : W.glassesWord)}</small>
            </output>
            <button className="guide-step-btn" onClick={() => setN(Math.min(MAX_SERVINGS, n + 1))} disabled={n >= MAX_SERVINGS} aria-label={say(W.more)}>+</button>
          </div>
          <UnitSwitch className="guide-unit" />
          <div className="guide-art small">{glass}</div>
          <p className="guide-text">
            {pick(GLASS_LABEL[c.glass])}
            {GLASS_PREP[step.glassPrep] && <> · {say(GLASS_PREP[step.glassPrep]!)}</>}
          </p>
          {n > 1 && <p className="guide-note">{step.rounds === n && step.perRound === 1 ? say(W.roundsGlass) : step.rounds > 1 ? say(W.rounds, { v: pick(vessel), k: step.perRound, r: step.rounds }) : null}</p>}
          <p className="guide-label">{say(W.tools)}</p>
          <ul className="guide-tools">
            {step.tools.map((t) => (
              <li key={t.en}>{pick(t)}</li>
            ))}
          </ul>
        </>
      );
    }
    case "ice":
      return (
        <>
          <span className="eyebrow">{say(W.ice)}</span>
          <h2 id="guide-h">{pick(ICE_LABEL[step.ice])}</h2>
          <IceArt kind={step.ice} />
          <p className="guide-text">
            {say(step.into === "shaker" ? W.iceShaker : step.into === "mixing" ? W.iceMixing : step.into === "blender" ? W.iceBlender : step.ice === "sphere" || step.ice === "collins" ? W.icePlace : W.iceGlass)}
          </p>
        </>
      );
    case "pour": {
      const ing = ingredientById(step.id);
      const m = step.measure;
      const words = measureWords(m, unit);
      return (
        <>
          <span className="eyebrow">{step.perGlass ? say(W.perGlass) : pick(INTO[step.into])}</span>
          <h2 id="guide-h" lang={ing ? nameLang(ing.name) : undefined}>{ing ? pick(ing.name) : step.id}</h2>
          <p className="guide-amount">{amount(m, say, unit, lang)}</p>
          <PourArt m={m} color={ing?.color ?? "#c9a961"} unit={unit} />
          {words && <p className="guide-text">{pick(words)}</p>}
          {m.kind === "handful" && <p className="guide-text">{say(W.pourHand)}</p>}
          {m.kind === "dash" && <p className="guide-text">{say(W.pourDash)}</p>}
          {step.layer === 1 && <p className="guide-text">{say(W.pourFirst)}</p>}
          {step.layer && step.layer > 1 && <p className="guide-text">{say(W.pourLayer, { n: step.layer })}</p>}
          {m.kind === "top" && <p className="guide-text">{say(W.pourTop, { ml: inUnit(m.ml, unit, lang) })}</p>}
        </>
      );
    }
    case "work":
      return (
        <>
          <span className="eyebrow">{step.seconds ? `${step.seconds} ${say(W.seconds)}` : say(W.inGlass)}</span>
          <h2 id="guide-h">{pick(step.what)}</h2>
          {step.seconds > 0 ? <Timer seconds={step.seconds} method={step.method} world={world} sfx={sfx} say={say} /> : <div className="guide-art">{glass}</div>}
          <p className="guide-text">{pick(step.how)}</p>
        </>
      );
    case "strain":
      return (
        <>
          <span className="eyebrow">{step.into > 1 ? say(W.glasses, { n: step.into }) : say(W.glass1)}</span>
          <h2 id="guide-h">{say(step.blend ? W.pourOut : W.strain)}</h2>
          <div className="guide-art">{glass}</div>
          <p className="guide-text">{say(step.blend ? W.strainBlend : step.double ? W.strainDouble : W.strainStir)}</p>
          {!step.blend && <p className="guide-text">{say(step.over === "none" ? W.overUp : W.overIce)}</p>}
          {step.into > 1 && <p className="guide-note">{say(W.share, { n: step.into })}</p>}
        </>
      );
    case "repeat":
      return (
        <>
          <span className="eyebrow">{say(W.repeat)}</span>
          <h2 id="guide-h">× {step.rounds}</h2>
          <p className="guide-text">{step.rounds - 1 === 1 ? say(W.repeatOnce) : say(W.repeatText, { r: step.rounds - 1 })}</p>
          {step.last && (
            <>
              <p className="guide-label">{step.last.servings === 1 ? say(W.repeatLast1) : say(W.repeatLast, { n: step.last.servings })}</p>
              <ul className="guide-list">
                {step.last.pours.map((p) => {
                  const ing = ingredientById(p.id);
                  return (
                    <li key={p.id}>
                      <span lang={ing ? nameLang(ing.name) : undefined}>{ing ? pick(ing.name) : p.id}</span>
                      <b>{amount(p.measure, say, unit, lang)}</b>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <button className="btn ghost guide-again" onClick={() => goTo(1)}>
            ↺ {say(W.repeatShow)}
          </button>
        </>
      );
    case "garnish": {
      const g = GARNISHES[step.garnish] ?? GARNISHES.none;
      return (
        <>
          <span className="eyebrow">{say(W.garnish)}</span>
          <h2 id="guide-h">{capital(pick(g))}</h2>
          <div className="guide-art">{glass}</div>
          {step.note && <p className="guide-text">{pick(step.note)}</p>}
        </>
      );
    }
    case "serve":
      return (
        <>
          <span className="eyebrow">{say(W.serve)}</span>
          <h2 id="guide-h" className="guide-cheers" lang="en">{CHEERS[world]}</h2>
          <div className="guide-art big">{glass}</div>
          <p className="guide-text">{say(W.ready, { name: pick(c.name) })} {say(step.hot ? W.hot : W.cold)}</p>
        </>
      );
  }
}

const capital = (s: string) => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);

/** "45 ml", "2 dashes", "a handful", "top up". */
function amount(m: Measure, say: Say, unit: Unit, lang: "tr" | "en") {
  if (m.kind === "jigger" || m.kind === "jug") return inUnit(m.ml, unit, lang);
  if (m.kind === "dash") return say(m.n === 1 ? W.dash : W.dashes, { n: m.n });
  if (m.kind === "handful") return say(W.handful);
  return say(W.top);
}

// ───────────────────────────────────────────── the timer

function Timer({ seconds, method, world, sfx, say }: { seconds: number; method: string; world: NonNullable<ReturnType<typeof usePrefs>["world"]>; sfx: boolean; say: Say }) {
  const [left, setLeft] = useState(seconds * 1000);
  const [running, setRunning] = useState(false);
  const stop = useRef<() => void>(() => {});
  const done = left <= 0;

  useEffect(() => {
    if (!running) return;
    const end = Date.now() + left;
    let said = Math.ceil(left / 1000);
    if (sfx) stop.current = playWork(method, left / 1000);
    const id = setInterval(() => {
      const ms = Math.max(0, end - Date.now());
      setLeft(ms);
      const s = Math.ceil(ms / 1000);
      if (s < said) {
        said = s;
        if (sfx && s > 0 && s <= 3) playGuideTick(world, s);
      }
      if (ms <= 0) {
        clearInterval(id);
        setRunning(false);
        if (sfx) playGuideDone(world);
        navigator.vibrate?.([120, 60, 120]);
      }
    }, 100);
    return () => {
      clearInterval(id);
      stop.current();
      stop.current = () => {};
    };
    // `left` is read once when the timer starts: the interval keeps its own clock
  }, [running]);

  const toggle = () => {
    if (done) {
      setLeft(seconds * 1000);
      return;
    }
    if (!running && sfx) playGuideTick(world, 4);
    setRunning((r) => !r);
  };
  const r = 84;
  const len = 2 * Math.PI * r;
  const part = left / (seconds * 1000);
  const shown = Math.ceil(left / 1000);
  return (
    <div className={`guide-timer ${running ? "on" : ""} ${done ? "done" : ""}`}>
      <svg viewBox="0 0 200 200" aria-hidden>
        <circle className="t-track" cx="100" cy="100" r={r} />
        <circle className="t-ring" cx="100" cy="100" r={r} strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - part)} transform="rotate(-90 100 100)" />
        {Array.from({ length: seconds }, (_, k) => {
          const ang = (k / seconds) * 2 * Math.PI - Math.PI / 2;
          const big = seconds <= 30 || k % 5 === 0;
          const r0 = big ? 94 : 96;
          return <line key={k} className="t-tick" x1={100 + cos(ang) * r0} y1={100 + sin(ang) * r0} x2={100 + cos(ang) * 99} y2={100 + sin(ang) * 99} />;
        })}
      </svg>
      <div className="t-face">
        <b role="timer" aria-live="off">{done ? "✓" : shown >= 60 ? `${Math.floor(shown / 60)}:${String(shown % 60).padStart(2, "0")}` : shown}</b>
        {done && <small>{say(W.timerDone)}</small>}
      </div>
      <button className={`btn t-btn ${running ? "ghost" : ""}`} onClick={toggle}>
        {say(done ? W.timerAgain : running ? W.timerPause : W.timerGo)}
      </button>
    </div>
  );
}

// ───────────────────────────────────────────── drawings

/** What a pour is measured with: one jigger per fill, a dasher bottle, a sprig, a bottle tipped to top up. */
function PourArt({ m, color, unit }: { m: Measure; color: string; unit: Unit }) {
  if (m.kind === "jigger")
    return (
      <div className="guide-jiggers">
        {m.fills.map((f, k) => (
          <Jigger key={k} f={f} color={color} unit={unit} />
        ))}
      </div>
    );
  if (m.kind === "jug") return <Jug ml={m.ml} color={color} unit={unit} />;
  if (m.kind === "dash")
    return (
      <svg className="guide-pic" viewBox="0 0 120 150" aria-hidden>
        <g transform="rotate(160 60 60)">
          <rect x="44" y="20" width="32" height="62" rx="8" fill={color} opacity="0.85" />
          <rect x="44" y="20" width="32" height="62" rx="8" className="p-line" />
          <rect x="50" y="34" width="20" height="30" className="p-label" />
          <path d="M54 20 V8 H66 V20" className="p-line" />
        </g>
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={58 + (k % 2) * 6} cy={112 + k * 12} r={3.2 - k * 0.6} fill={color} />
        ))}
      </svg>
    );
  if (m.kind === "handful")
    return (
      <svg className="guide-pic" viewBox="0 0 120 120" aria-hidden>
        <path d="M60 108 C60 80 58 50 60 18" className="p-line" />
        {[30, 48, 66, 84].map((y, k) => (
          <g key={y}>
            <path d={`M60 ${y + 6} C${k % 2 ? 84 : 36} ${y - 2} ${k % 2 ? 96 : 24} ${y + 14} ${k % 2 ? 66 : 54} ${y + 18} Z`} fill={color} opacity="0.85" />
            <path d={`M60 ${y + 6} C${k % 2 ? 84 : 36} ${y - 2} ${k % 2 ? 96 : 24} ${y + 14} ${k % 2 ? 66 : 54} ${y + 18} Z`} className="p-line thin" />
          </g>
        ))}
      </svg>
    );
  if (m.kind === "top")
    return (
      <svg className="guide-pic" viewBox="0 0 140 130" aria-hidden>
        <g transform="rotate(-118 70 50)">
          <path d="M58 6 H82 V26 C96 34 96 40 96 52 V104 H44 V52 C44 40 44 34 58 26 Z" fill={color} opacity="0.55" />
          <path d="M58 6 H82 V26 C96 34 96 40 96 52 V104 H44 V52 C44 40 44 34 58 26 Z" className="p-line" />
        </g>
        <path d="M28 70 C26 86 30 100 34 120" className="p-stream" stroke={color} />
        {[0, 1, 2, 3].map((k) => (
          <circle key={k} cx={40 + k * 9} cy={112 - (k % 2) * 10} r="2" className="p-bubble" />
        ))}
      </svg>
    );
  return null;
}

/**
 * A double jigger: the cup in use on top, the other one under it, waist to waist. The liquid
 * rises to the height a cone that widens upwards holds at this fill (levelFor), the lines on the
 * inside at a quarter, half and three quarters of the cup.
 */
function Jigger({ f, color, unit }: { f: JiggerFill; color: string; unit: Unit }) {
  const big = f.cup === 60;
  const H = big ? 92 : 70;
  const rt = big ? 40 : 33;
  const Ho = big ? 70 : 92;
  const ro = big ? 33 : 40;
  const rb = 13;
  const cx = 60;
  const top = 14;
  const waist = top + H;
  const bottom = waist + Ho;
  const at = (h: number) => ({ y: waist - h * H, r: rb + (rt - rb) * h });
  const lv = at(levelFor(f.fill, rb, rt));
  const lines = [0.25, 0.5, 0.75].map((x) => ({ x, ...at(levelFor(x, rb, rt)) }));
  const ml = qty(f.cup * f.fill, unit);
  return (
    <figure className="guide-jigger">
      <svg viewBox={`0 0 150 ${bottom + 12}`} aria-hidden>
        {/* the cup in use */}
        <path d={`M${cx - rt} ${top} L${cx - rb} ${waist} L${cx + rb} ${waist} L${cx + rt} ${top}`} className="j-cup" />
        <path d={`M${cx - rb} ${waist} L${cx - lv.r} ${lv.y} L${cx + lv.r} ${lv.y} L${cx + rb} ${waist} Z`} fill={color} className="j-liquid" />
        <ellipse cx={cx} cy={lv.y} rx={lv.r} ry={2.6} fill={color} className="j-surface" />
        {lines.map((q) => (
          <line key={q.x} x1={cx + q.r - 9} y1={q.y} x2={cx + q.r - 2} y2={q.y} className="j-mark" />
        ))}
        <path d={`M${cx - rt} ${top} L${cx - rb} ${waist} M${cx + rb} ${waist} L${cx + rt} ${top}`} className="j-wall" />
        <ellipse cx={cx} cy={top} rx={rt} ry={4} className="j-rim" />
        <path d={`M${cx - rt + 7} ${top + 6} L${cx - rb - 1} ${waist - 6}`} className="j-shine" />
        {/* the other cup, upside down under it */}
        <path d={`M${cx - rb} ${waist} L${cx - ro} ${bottom} L${cx + ro} ${bottom} L${cx + rb} ${waist}`} className="j-cup other" />
        <ellipse cx={cx} cy={bottom} rx={ro} ry={4} className="j-rim other" />
        <rect x={cx - rb - 2} y={waist - 3} width={(rb + 2) * 2} height="6" rx="2" className="j-waist" />
        {/* the line to fill to */}
        {f.fill < 0.985 && <path d={`M${cx + lv.r + 3} ${lv.y} H${cx + rt + 14}`} className="j-lead" />}
        {f.fill < 0.985 && (
          <text x={cx + rt + 16} y={lv.y + 4} className="j-ml">
            {ml}
          </text>
        )}
      </svg>
      <figcaption>
        <span lang="en">{cupLabel(f.cup, unit)}</span>{f.times > 1 && <b> × {f.times}</b>}
      </figcaption>
    </figure>
  );
}

/**
 * A measuring jug for the big amounts (more than three big cups), filled to its line. Its marks
 * are in the visitor's unit: every 50 ml (numbered each 100, or each 10 cl), or every ounce
 * (numbered each 4; every 2 on a big jug).
 */
function Jug({ ml, color, unit }: { ml: number; color: string; unit: Unit }) {
  const oz = unit === "oz";
  const step = oz ? OZ : 50; // ml between two marks
  const full = oz ? Math.max(8, Math.ceil(ml / OZ / 8) * 8) * OZ : Math.max(250, Math.ceil(ml / 250) * 250);
  const every = oz && full / OZ > 16 ? 2 : 1;
  const top = 22;
  const base = 138;
  const h = base - top;
  const y = base - (ml / full) * h;
  const marks = Array.from({ length: Math.round(full / step / every) }, (_, k) => (k + 1) * every);
  return (
    <svg className="guide-pic guide-jug" viewBox="0 0 170 150" aria-hidden>
      <path d={`M34 ${y} H116 V${base - 6} Q116 ${base} 110 ${base} H40 Q34 ${base} 34 ${base - 6} Z`} fill={color} opacity="0.85" />
      <ellipse cx="75" cy={y} rx="41" ry="2.4" fill={color} />
      <path d={`M24 ${top - 6} L34 ${top} V${base - 6} Q34 ${base} 40 ${base} H110 Q116 ${base} 116 ${base - 6} V${top - 8}`} className="p-line" />
      <path d={`M116 ${top + 14} C142 ${top + 14} 142 ${top + 70} 116 ${top + 70}`} className="p-line" />
      {marks.map((k) => {
        const my = base - ((k * step) / full) * h;
        const major = oz ? k % 4 === 0 : k % 2 === 0;
        return (
          <g key={k}>
            <line x1="34" y1={my} x2={major ? 50 : 44} y2={my} className="p-line thin" />
            {major && (
              <text x="53" y={my + 4} className="jug-n">
                {oz ? k : unit === "cl" ? (k * step) / 10 : k * step}
              </text>
            )}
          </g>
        );
      })}
      <path d={`M117 ${y} H150`} className="j-lead" />
      <text x="152" y={y + 4} className="j-ml">
        {qty(ml, unit)}
      </text>
    </svg>
  );
}

function IceArt({ kind }: { kind: string }) {
  if (kind === "crushed")
    return (
      <svg className="guide-pic" viewBox="0 0 140 100" aria-hidden>
        {[
          [30, 60, 14, 10],
          [52, 70, 16, 11],
          [76, 62, 13, 12],
          [98, 72, 15, 10],
          [42, 44, 12, 9],
          [66, 46, 14, 10],
          [88, 48, 12, 9],
          [56, 28, 13, 10],
          [80, 30, 11, 9],
        ].map(([x, y, w, h], k) => (
          <path key={k} d={`M${x} ${y} l${w * 0.6} ${-h * 0.4} l${w * 0.4} ${h * 0.6} l${-w * 0.5} ${h * 0.5} Z`} className="ice-shard" />
        ))}
      </svg>
    );
  if (kind === "sphere")
    return (
      <svg className="guide-pic" viewBox="0 0 140 100" aria-hidden>
        <circle cx="70" cy="52" r="38" className="ice-cube" />
        <path d="M48 36 A26 26 0 0 1 70 24" className="ice-shine" />
      </svg>
    );
  if (kind === "collins")
    return (
      <svg className="guide-pic" viewBox="0 0 140 100" aria-hidden>
        <rect x="56" y="6" width="28" height="88" rx="5" className="ice-cube" />
        <path d="M62 14 V60" className="ice-shine" />
      </svg>
    );
  return (
    <svg className="guide-pic" viewBox="0 0 140 100" aria-hidden>
      {[
        [26, 46, -8],
        [62, 50, 6],
        [96, 44, -4],
        [44, 14, 10],
        [80, 16, -6],
      ].map(([x, y, rot], k) => (
        <g key={k} transform={`rotate(${rot} ${x + 15} ${y + 15})`}>
          <rect x={x} y={y} width="30" height="30" rx="5" className="ice-cube" />
          <path d={`M${x + 6} ${y + 7} H${x + 16}`} className="ice-shine" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Keeps the screen on while the guide is open (Screen Wake Lock API: Chrome, Safari 16.4+).
 * The browser lets the lock go when the tab is hidden, so it is asked for again on return.
 * Returns whether the screen is being kept on, so the guide can say so.
 */
function useWakeLock() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const wl = (navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<WakeLockSentinel> } }).wakeLock;
    if (!wl) return;
    let lock: WakeLockSentinel | null = null;
    let gone = false;
    const ask = async () => {
      if (gone || document.visibilityState !== "visible") return;
      try {
        lock = await wl.request("screen");
        if (gone) {
          void lock.release();
          return;
        }
        setOn(true);
        lock.addEventListener("release", () => setOn(false));
      } catch {
        setOn(false); // refused (low battery, a policy): the guide works all the same
      }
    };
    void ask();
    const onVis = () => void ask();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      gone = true;
      document.removeEventListener("visibilitychange", onVis);
      void lock?.release().catch(() => {});
    };
  }, []);
  return on;
}
