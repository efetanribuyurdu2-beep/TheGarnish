"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Echo } from "@/components/Echo";
import { GlassArt } from "@/components/GlassArt";
import { layersOf } from "@/core/layers";
import { Ornament } from "@/components/Ornament";
import { analyse } from "@/core/balance";
import { allCocktails } from "@/lib/catalog";
import { count } from "@/lib/count";
import { leading, optionOf, QUESTIONS, readFortune } from "@/lib/fortune";
import { usePrefs } from "@/lib/prefs";
import { playTransitionSfx } from "@/lib/sfx";
import { nameLang } from "@/lib/ui";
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
  const [answers, setAnswers] = useState<string[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [shown, setShown] = useState(false);
  const timers = useRef<number[]>([]);
  const readRef = useRef<HTMLDivElement>(null);

  const step = answers.length;
  const asking = step < QUESTIONS.length;
  const reading = asking ? null : readFortune(allCocktails(world, creations), answers, world, season?.id, zero);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (shown) timers.current.push(window.setTimeout(() => readRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 250));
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
    later(still ? 0 : 1500, () => setShown(true));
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

  return (
    <div className="fal">
      <header className="page-head">
        <Ornament />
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
                <OptIcon id={o.id} />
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
              </div>
            )}
          </section>
        )
      )}
    </div>
  );
}

/** One fine-line drawing per answer, in the world's accent. */
function OptIcon({ id }: { id: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const art: Record<string, React.ReactNode> = {
    terrace: (
      <g {...p}>
        <path d="M12 26a10 10 0 0 1 20 0" />
        <path d="M22 9v3M11 14l2 2M33 14l-2 2M7 22h2M35 22h2" />
        <path d="M5 30c3-2 5-2 8 0s5 2 8 0 5-2 8 0 5 2 8 0M9 35c3-2 5-2 8 0s5 2 8 0 5-2 8 0" />
      </g>
    ),
    table: (
      <g {...p}>
        <path d="M22 6c3 4 3 7 0 9-3-2-3-5 0-9Z" />
        <path d="M18 18h8v16h-8z" />
        <path d="M22 18v-3M10 38h24M14 34h16" />
      </g>
    ),
    club: (
      <g {...p}>
        <path d="M17 31V11l16-4v20" />
        <ellipse cx="13.5" cy="31" rx="4" ry="3" />
        <ellipse cx="29.5" cy="27" rx="4" ry="3" />
        <path d="M17 16l16-4" />
        <path d="M6 10a5 5 0 0 0 6 6 6 6 0 1 1-6-6Z" />
      </g>
    ),
    snow: (
      <g {...p}>
        <path d="M22 5v34M7.3 13.5l29.4 17M7.3 30.5l29.4-17" />
        <path d="M18 8l4 4 4-4M18 36l4-4 4 4M7 18.5l5.5-1.5L11 11.5M37 25.5l-5.5 1.5 1.5 5.5M7 25.5l5.5 1.5L11 32.5M37 18.5l-5.5-1.5 1.5-5.5" />
      </g>
    ),
    lemon: (
      <g {...p}>
        <path d="M8 30c6 4 12-2 10-8s4-10 9-8 6 9 1 12-4 9 2 10 9-3 8-8" />
        <path d="M10 33c5 2 10-3 9-8M29 26c-3 2-3 6 0 8" opacity="0.55" />
      </g>
    ),
    honey: (
      <g {...p}>
        <path d="M22 8c5 8 9 13 9 18a9 9 0 0 1-18 0c0-5 4-10 9-18Z" />
        <path d="M17 27a5 5 0 0 0 5 5" />
        <path d="M33 8l-6 6M30 7l2 2M34 11l-2-2" opacity="0.6" />
      </g>
    ),
    orange: (
      <g {...p}>
        <circle cx="22" cy="22" r="14" />
        <circle cx="22" cy="22" r="11" opacity="0.6" />
        <path d="M22 11v22M11 22h22M14.2 14.2l15.6 15.6M29.8 14.2 14.2 29.8" opacity="0.8" />
      </g>
    ),
    mint: (
      <g {...p}>
        <path d="M10 34C10 18 20 8 35 7c0 15-9 26-25 27Z" />
        <path d="M10 34 28 15M16 27l-1-6M21 22l-1-7M16 27l6 1M21 22l7 1" />
      </g>
    ),
    laugh: (
      <g {...p}>
        <path d="M17 6l2.5 8.5L28 17l-8.5 2.5L17 28l-2.5-8.5L6 17l8.5-2.5Z" />
        <path d="M31 24l1.5 4.5L37 30l-4.5 1.5L31 36l-1.5-4.5L25 30l4.5-1.5Z" />
        <path d="M33 8v4M31 10h4" />
      </g>
    ),
    talk: (
      <g {...p}>
        <path d="M6 10h20v12H14l-5 4v-4H6z" />
        <path d="M18 26v6h12l5 4v-4h3V20h-8" />
        <path d="M11 16h10" opacity="0.6" />
      </g>
    ),
    dance: (
      <g {...p}>
        <path d="M6 30c4-10 10-12 14-6s10 4 12-6 6-10 6-10" />
        <path d="M8 36c5-6 10-6 14-2s10 2 14-6" opacity="0.6" />
        <circle cx="36" cy="10" r="1.2" />
      </g>
    ),
    stars: (
      <g {...p}>
        <path d="M30 8a12 12 0 1 0 6 20A14 14 0 0 1 30 8Z" />
        <path d="M11 9l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM17 31l.8 2.2L20 34l-2.2.8L17 37l-.8-2.2L14 34l2.2-.8Z" />
      </g>
    ),
  };
  return (
    <svg viewBox="0 0 44 44" aria-hidden>
      {art[id]}
    </svg>
  );
}
