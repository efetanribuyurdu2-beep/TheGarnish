"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Echo } from "@/components/Echo";
import { GlassArt } from "@/components/GlassArt";
import { layersOf } from "@/core/layers";
import type { WorldId } from "@/core/types";
import { DoorPicture } from "@/components/DoorPicture";
import { bottleUrl, DRINK, glassUrl } from "@/lib/stage/assets";
import { trayScene } from "@/lib/stage/scenes";
import { useScene } from "@/lib/stage/useScene";
import { analyse } from "@/core/balance";
import { allCocktails } from "@/lib/catalog";
import { count } from "@/lib/count";
import { leading, optionOf, QUESTIONS, readFortune } from "@/lib/fortune";
import { usePrefs } from "@/lib/prefs";
import { playTransitionSfx } from "@/lib/sfx";
import { nameLang, fitWord } from "@/lib/ui";
import { useSeason } from "@/lib/useSeason";
import { pour } from "@/core/zero";

/**
 * İçki Falı: three questions, three cards face down, one chosen. It flips to the world's own
 * transition sound and shows the drink, with a line in the host's voice. Nothing is saved unless
 * the visitor saves the drink.
 */
export default function FalPage() {
  const { world: w, creations, zero, sfx, favourites, toggleFav, pick, t, lang } = usePrefs();
  const world = w ?? "maison";
  const season = useSeason();
  const router = useRouter();
  const [answers, setAnswers] = useState<string[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [shown, setShown] = useState(false);
  const timers = useRef<number[]>([]);
  const readRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);

  const step = answers.length;
  const asking = step < QUESTIONS.length;
  const reading = asking ? null : readFortune(allCocktails(world, creations), answers, world, season?.id, zero);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (!shown) return;
    if (readRef.current) timers.current.push(window.setTimeout(() => readRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 250));
    else {
      window.scrollTo({ top: 0, behavior: "smooth" });
      headRef.current?.focus({ preventScroll: true });
    }
  }, [shown]);

  const later = (ms: number, f: () => void) => {
    if (ms) timers.current.push(window.setTimeout(f, ms));
    else f();
  };

  const answer = (id: string) => {
    setAnswers((a) => [...a, id]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const draw = (i: number) => {
    if (chosen !== null || !reading) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setChosen(i);
    if (sfx && !still) playTransitionSfx(world);
    count("fal", { d: reading.drink.id });
    later(still ? 0 : 650, () => setFlipped(true));
    later(still ? 0 : 2500, () => setShown(true)); // time to read the card before its drink is set on the bar
  };

  const again = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setAnswers([]);
    setChosen(null);
    setFlipped(false);
    setShown(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const drink = reading?.drink;
  const poured = drink ? pour(drink, zero) : null;
  const look = poured ? analyse(poured.parts, drink!.method) : null;
  const lower = (s: string) => s.toLocaleLowerCase(lang === "tr" ? "tr" : "en");

  // what the card says, the same words on the card's page and beside the glass
  const told = reading && drink && (
    <>
      <p className="fal-line">{pick(reading.line)}</p>
      <p className="fal-why">
        {t("falWhy", { a: lower(t(`f_${leading(drink)[0]}` as const)), b: lower(t(`f_${leading(drink)[1]}` as const)) })}
        <span>
          {answers.map((id, q) => pick(optionOf(q, id)!.name)).join(" · ")}
        </span>
      </p>
      <div className="row-gap fal-actions">
        <Link href={`/cocktails/${drink.id}`} className="btn">
          {t("falRecipe")} →
        </Link>
        <button className={`btn ghost ${favourites.includes(drink.id) ? "on" : ""}`} onClick={() => toggleFav(drink.id)}>
          {favourites.includes(drink.id) ? `♥ ${t("falSaved")}` : `♡ ${t("falSave")}`}
        </button>
      </div>
      <button className="fal-back fal-again" onClick={again}>
        ↺ {t("falAgain")}
      </button>
      {reading.others.length > 0 && (
        <p className="fal-others">
          <span>{t("falOthers")}</span>
          {reading.others.map((c, k) => (
            <span key={c.id}>
              {k > 0 && " · "}
              <Link href={`/cocktails/${c.id}`} lang={nameLang(c.name)}>
                {pick(c.name)}
              </Link>
            </span>
          ))}
        </p>
      )}
    </>
  );

  // the card turned over: its drink stands on the bar, the two on the other cards behind it (the visitor's own drink has no picture to stand there)
  const onBar = reading && drink && shown && DRINK[drink.id] ? [drink, ...reading.others].map((c) => c.id) : null;
  useScene(() => onBar && trayScene(world, onBar, (id) => router.push(`/cocktails/${id}`)), onBar?.join() ?? "");
  if (reading && drink && onBar)
    return (
      <article className="drinkpage fal-told">
        <header className="detail-head">
          <p className="fal-opener">{pick(reading.opener)}</p>
          <h1 ref={headRef} tabIndex={-1} lang={nameLang(drink.name)} style={fitWord(pick(drink.name))}>
            {pick(drink.name)}
            {poured?.swapped && <small> 0%</small>}
          </h1>
        </header>
        {told}
      </article>
    );

  return (
    <div className="fal">
      <header className="page-head">
        <h1>{t("nav_fal")}</h1>
        <Echo text={t("nav_fal")} />
        <p>{t("falSub")}</p>
      </header>

      {asking ? (
        <section className="fal-q" key={step} aria-live="polite">
          <p className="fal-step">
            {QUESTIONS.map((q, i) => (
              <i key={q.id} className={i < step ? "done" : i === step ? "now" : ""} aria-hidden />
            ))}
            <span>{t("falStep", { n: step + 1, of: QUESTIONS.length })}</span>
          </p>
          <h2 className="fal-ask">{pick(QUESTIONS[step].ask)}</h2>
          <div className="fal-opts">
            {QUESTIONS[step].options.map((o, k) => (
              <button key={o.id} className="fal-opt" style={{ "--k": k } as React.CSSProperties} onClick={() => answer(o.id)}>
                <OptPic id={o.id} />
                <span>{pick(o.name)}</span>
              </button>
            ))}
          </div>
          {step > 0 && (
            <button className="fal-back" onClick={() => setAnswers((a) => a.slice(0, -1))}>
              ‹ {t("falBack")}
            </button>
          )}
        </section>
      ) : (
        reading && (
          <section className={`fal-table ${chosen !== null ? "drawn" : ""}`}>
            <p className="fal-ask small">{chosen === null ? t("falPick") : " "}</p>
            <div className="fal-deck">
              {[0, 1, 2].map((i) => (
                <button
                  key={i}
                  className={`fal-slot ${chosen === i ? "chosen" : chosen !== null ? "away" : ""} ${chosen === i && flipped ? "flipped" : ""}`}
                  style={{ "--i": i } as React.CSSProperties}
                  onClick={() => draw(i)}
                  disabled={chosen !== null && chosen !== i}
                  aria-label={chosen === i && flipped ? pick(reading.drink.name) : t("falCard", { n: i + 1 })}
                >
                  <span className="fal-card">
                    <span className="fal-face fal-back-face" aria-hidden>
                      <b className="fal-band" />
                      <b className="fal-emblem" />
                      <b className="fal-band" />
                    </span>
                    <span className="fal-face fal-front">
                      <b className="fal-band" />
                      {chosen === i && look && (
                        <>
                          <span className="fal-glass">
                            <GlassArt id={drink!.id} glass={drink!.glass} color={look.color} opaque={look.opaque} ice={drink!.ice} method={drink!.method} garnish={drink!.garnish} layers={layersOf(drink!)} size={92} />
                          </span>
                          <span className="fal-name" lang={nameLang(drink!.name)}>
                            {pick(drink!.name)}
                          </span>
                          {poured?.swapped && <span className="fal-zero">0%</span>}
                        </>
                      )}
                      <b className="fal-band" />
                    </span>
                  </span>
                </button>
              ))}
            </div>

            {shown && drink && (
              <div className="fal-read" ref={readRef}>
                <p className="fal-opener">{pick(reading.opener)}</p>
                {told}
              </div>
            )}
          </section>
        )
      )}
    </div>
  );
}

/** each answer as a picture: an evening and a moment are one of our rooms, a taste is what gives it */
const ROOM: Record<string, WorldId> = { terrace: "riviera", table: "anatolia", club: "jazz", snow: "boreal", laugh: "tiki", talk: "maison", dance: "sakura", stars: "cosmos" };
const TASTE: Record<string, string> = { lemon: "g-lemon-wheel", orange: "g-orange-slice", mint: "g-mint" };
function OptPic({ id }: { id: string }) {
  const { lang } = usePrefs();
  if (ROOM[id]) return <DoorPicture id={ROOM[id]} drink={null} />;
  return <img className="opt-taste" src={id === "honey" ? bottleUrl("honey", lang) : glassUrl(TASTE[id])} alt="" />;
}
