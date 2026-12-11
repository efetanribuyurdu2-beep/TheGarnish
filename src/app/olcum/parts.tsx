"use client";

import { useEffect, useState } from "react";
import { countingOn, setCounting } from "@/lib/count";

export type DayCol = { day: string; label: string; long: string; visits: number; people: number; views: number };

const n = (x: number) => x.toLocaleString("tr-TR");

/**
 * Visits by day: one column per day of the period (empty days too), a readout that follows the
 * pointer or the keyboard and starts on the busiest day, and the same numbers as a table. The labels
 * come from the server (dates formatted once, so the page wakes up without a mismatch).
 */
export function Daily({ days }: { days: DayCol[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...days.map((d) => d.visits));
  const best = days.reduce((a, d) => (d.visits > a.visits ? d : a), days[0]);
  const shown = hover !== null ? days[hover] : best;
  const step = days.length <= 7 ? 1 : days.length <= 30 ? 7 : 14;
  return (
    <section className="ol-card">
      <p className="ol-eyebrow">Günler</p>
      <h2>Günlük ziyaret</h2>
      <p className="ol-readout" aria-live="polite">
        {hover === null && best.visits > 0 ? "En yoğun gün: " : ""}
        <strong>{shown.long}</strong> · {n(shown.visits)} ziyaret · {n(shown.people)} cihaz · {n(shown.views)} sayfa
      </p>
      <div className="ol-cols" style={{ ["--n" as string]: days.length }} onMouseLeave={() => setHover(null)}>
        <span className="ol-axis-top" aria-hidden>
          {n(max)}
        </span>
        {days.map((d, k) => (
          <button
            key={d.day}
            type="button"
            className={`ol-col${hover === k ? " on" : ""}`}
            onMouseEnter={() => setHover(k)}
            onFocus={() => setHover(k)}
            onBlur={() => setHover(null)}
            aria-label={`${d.long}: ${d.visits} ziyaret`}
          >
            <span className="ol-col-bar" style={{ height: d.visits ? `${Math.max(3, (d.visits / max) * 100)}%` : 0 }} />
          </button>
        ))}
      </div>
      <div className="ol-cols-axis" style={{ ["--n" as string]: days.length }} aria-hidden>
        {days.map((d, k) => (
          <span key={d.day}>{(days.length - 1 - k) % step === 0 ? d.label : ""}</span>
        ))}
      </div>
      <details className="ol-table">
        <summary>Tablo olarak</summary>
        <div className="ol-scroll">
          <table>
            <thead>
              <tr>
                <th>Gün</th>
                <th>Ziyaret</th>
                <th>Cihaz</th>
                <th>Sayfa</th>
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map((d) => (
                <tr key={d.day}>
                  <td>{d.long}</td>
                  <td>{n(d.visits)}</td>
                  <td>{n(d.people)}</td>
                  <td>{n(d.views)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

/** Whether the device the owner reads this on is counted: the owner's own visits would only blur the numbers. */
export function ThisDevice() {
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => setOn(countingOn()), []);
  if (on === null) return null;
  return (
    <p className="ol-device">
      {on ? "Bu cihaz sayılıyor." : "Bu cihaz sayılmıyor."}{" "}
      <button
        type="button"
        className="ol-link"
        onClick={() => {
          setCounting(!on);
          setOn(!on);
        }}
      >
        {on ? "Sayılmasın" : "Yeniden say"}
      </button>
    </p>
  );
}
