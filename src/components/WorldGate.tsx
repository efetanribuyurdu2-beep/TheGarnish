"use client";

import { useState } from "react";
import { PALETTES, WORLDS, type World } from "@/core/data/worlds";
import { usePrefs } from "@/lib/prefs";
import type { PaletteId } from "@/core/types";
import { LogoFull } from "@/core/components/Logo";
import { Nazar } from "@/components/WorldBackdrop";
import { SfxToggle } from "@/components/SfxToggle";
import { nameLang } from "@/lib/ui";
import { DoorLine, useDoor } from "@/components/JazzDoor";

const ICON: Record<string, string> = {
  maison: "◆",
  anatolia: "",
  cosmos: "✦",
  jazz: "♫",
  sakura: "❀",
  alchemist: "☿",
  tiki: "☀",
  boreal: "❄",
  riviera: "❦",
};

export function LangToggle() {
  const { lang, set } = usePrefs();
  return (
    <div className="lang-toggle" role="group" aria-label="Language">
      {(["tr", "en"] as const).map((l) => (
        <button key={l} className={lang === l ? "on" : ""} onClick={() => set({ lang: l })} aria-pressed={lang === l}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function WorldGate() {
  const { t, pick, world, palette, openGate, travel, jazzKey } = usePrefs();
  const firstVisit = world === null;
  const [adult, setAdult] = useState(!firstVisit);
  const [step, setStep] = useState<{ kind: "list" } | { kind: "palette"; w: World } | { kind: "door"; w: World }>({ kind: "list" });
  const [chosenPalette, setChosenPalette] = useState<PaletteId>(palette);

  const enter = (w: World, p?: PaletteId) => travel(w.id, { ...(p ? { palette: p } : {}), ...(w.password ? { jazzKey: true } : {}) });
  const doorWorld = step.kind === "door" ? step.w : undefined;
  const door = useDoor(doorWorld, () => doorWorld && enter(doorWorld));

  const choose = (w: World) => {
    if (!adult) return;
    if (w.id === "maison") setStep({ kind: "palette", w });
    else if (w.password && world !== "jazz" && !jazzKey) {
      door.reset();
      setStep({ kind: "door", w });
    } else enter(w);
  };

  return (
    <div className="gate" role="dialog" aria-modal="true" aria-label={t("chooseWorld")}>
      <div className="gate-top">
        {!firstVisit && (
          <button className="link" onClick={() => openGate(false)}>
            ← {t("back")}
          </button>
        )}
        <span className="gate-tools">
          <SfxToggle />
          <LangToggle />
        </span>
      </div>
      <div className="gate-inner">
        <div className="gate-logo">
          <LogoFull width={220} />
        </div>

        {step.kind === "list" && (
          <>
            <h1 className="gate-title">{t("chooseWorld")}</h1>
            <p className="gate-sub">{t("chooseWorldSub")}</p>
            {firstVisit && (
              <label className="age">
                <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
                <span>{t("age")}</span>
              </label>
            )}
            <div className={`world-grid ${adult ? "" : "locked"}`}>
              {WORLDS.map((w) => (
                <button
                  key={w.id}
                  className={`world-card wc-${w.id} ${world === w.id ? "current" : ""}`}
                  onClick={() => choose(w)}
                  disabled={!adult}
                  style={{ "--c0": w.swatch[0], "--c1": w.swatch[1], "--c2": w.swatch[2] } as React.CSSProperties}
                >
                  <span className="wc-icon">{w.id === "anatolia" ? <Nazar size={30} /> : ICON[w.id]}</span>
                  <span className="wc-name" lang="en">{pick(w.name)}</span>
                  <span className="wc-tag">{pick(w.tagline)}</span>
                  <span className="wc-swatch">
                    {w.swatch.map((c) => (
                      <i key={c} style={{ background: c }} />
                    ))}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        {step.kind === "palette" && (
          <div className="gate-step">
            <h2 className="gate-title" lang={nameLang(step.w.name)}>{pick(step.w.name)}</h2>
            <p className="gate-sub">{t("palette")}</p>
            <div className="palette-row">
              {PALETTES.map((p) => (
                <button key={p.id} className={`palette-chip ${chosenPalette === p.id ? "on" : ""}`} onClick={() => setChosenPalette(p.id)}>
                  <span className="pc-dot" style={{ background: `linear-gradient(135deg, ${p.swatch[0]} 50%, ${p.swatch[1]} 50%)` }} />
                  {pick(p.name)}
                </button>
              ))}
            </div>
            <div className="row-gap">
              <button className="link" onClick={() => setStep({ kind: "list" })}>← {t("back")}</button>
              <button className="btn" onClick={() => enter(step.w, chosenPalette)}>{t("enter")}</button>
            </div>
          </div>
        )}

        {step.kind === "door" && (
          <div className="gate-step door">
            <div className={`peephole ${door.wrong ? "shake" : ""}`}>
              <span>{t("password")}</span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                door.knock();
              }}
            >
              <input className="input center" value={door.pw} onChange={(e) => door.setPw(e.target.value)} placeholder="• • • • •" autoFocus aria-label={t("password")} />
              <DoorLine w={step.w} tries={door.tries} />
              <div className="row-gap">
                <button type="button" className="link" onClick={() => setStep({ kind: "list" })}>← {t("back")}</button>
                <button className="btn">{t("knock")}</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
