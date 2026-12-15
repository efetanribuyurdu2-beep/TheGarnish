"use client";

import { usePrefs } from "@/lib/prefs";
import { UNITS, UNIT_LABEL } from "@/lib/units";

/**
 * ml · oz · cl (Barım 2.0): how every recipe is measured, remembered (and in the cookie, so the
 * next page is drawn in it). Shown above a drink's ingredients, in My Bar and in Guided Making.
 */
export function UnitSwitch({ className = "" }: { className?: string }) {
  const { unit, set, lang } = usePrefs();
  return (
    <div className={`unit-switch ${className}`} role="group" aria-label={lang === "tr" ? "Ölçü birimi" : "Measure in"}>
      {UNITS.map((u) => (
        <button
          key={u}
          type="button"
          lang="en"
          className={u === unit ? "on" : ""}
          aria-pressed={u === unit}
          onClick={() => set({ unit: u })}
        >
          {UNIT_LABEL[u]}
        </button>
      ))}
    </div>
  );
}

/** "− 2 kadeh +": how many glasses a recipe is shown for (1–12). */
export function Servings({ n, onChange, max = 12 }: { n: number; onChange: (n: number) => void; max?: number }) {
  const { lang } = usePrefs();
  const word = lang === "tr" ? "kadeh" : n === 1 ? "glass" : "glasses";
  return (
    <div className="servings" role="group" aria-label={lang === "tr" ? "Kaç kadeh" : "How many glasses"}>
      <button type="button" onClick={() => onChange(Math.max(1, n - 1))} disabled={n <= 1} aria-label={lang === "tr" ? "Bir eksik" : "One fewer"}>
        −
      </button>
      <output aria-live="polite">
        <b>{n}</b> {word}
      </output>
      <button type="button" onClick={() => onChange(Math.min(max, n + 1))} disabled={n >= max} aria-label={lang === "tr" ? "Bir fazla" : "One more"}>
        +
      </button>
    </div>
  );
}
