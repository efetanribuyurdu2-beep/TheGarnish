"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { COCKTAILS } from "@/core/data/cocktails";
import { atmosOK, loop, stage } from "@/lib/atmos/gl";
import { SPACE } from "@/lib/atmos/space";
import { CONSTELLATIONS, DWELL, lit, starsOf } from "@/lib/atmos/constellations";
import { usePrefs } from "@/lib/prefs";
import { nameLang } from "@/lib/ui";

const FOUND = "garnish:constellations";

/**
 * Cosmos's flashlight (space.ts, constellations.ts): a button on the home page turns the page into the night sky,
 * and the finger becomes a beam. Three constellations hide in it, each a glass drawn in stars; resting the beam on
 * one draws its lines and names the Cosmos drink served in that glass. Found ones are kept for the visit
 * (sessionStorage). Esc or "Işıkları aç" turns the page back on. Only where the browser can draw it (atmosOK).
 */
export function FlashlightButton() {
  const { lang } = usePrefs();
  const [can, setCan] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => setCan(atmosOK()), []);
  if (!can) return null;
  const tr = lang === "tr";
  return (
    <>
      <button className="btn ghost flash-btn" onClick={() => setOn(true)}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
          <path d="M9 3h6v4l-1.5 3v10.5h-3V10L9 7z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M12 13.5v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M5 2.5l2 2M19 2.5l-2 2M12 0.5v1.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        {tr ? "El fenerini yak" : "Light the torch"}
      </button>
      {on && createPortal(<Flashlight onClose={() => setOn(false)} />, document.body)}
    </>
  );
}

function Flashlight({ onClose }: { onClose: () => void }) {
  const { lang, pick } = usePrefs();
  const tr = lang === "tr";
  const ref = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [vp, setVp] = useState<[number, number]>([0, 0]);
  const [found, setFound] = useState<string[]>([]);
  const [fresh, setFresh] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const target = useRef<[number, number]>([0, 0]);
  const close = useCallback(() => setLeaving(true), []);
  const done = useRef(onClose);
  done.current = onClose;

  useEffect(() => {
    try {
      setFound(JSON.parse(sessionStorage.getItem(FOUND) ?? "[]"));
    } catch {
      /* ignore */
    }
    const size = () => setVp([window.innerWidth, window.innerHeight]);
    size();
    window.addEventListener("resize", size);
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", key);
    document.documentElement.classList.add("atmos-lock");
    return () => {
      window.removeEventListener("resize", size);
      window.removeEventListener("keydown", key);
      document.documentElement.classList.remove("atmos-lock");
    };
  }, [close]);

  const foundRef = useRef(found);
  foundRef.current = found;
  const leavingRef = useRef(leaving);
  leavingRef.current = leaving;

  useEffect(() => {
    const canvas = ref.current;
    const box = wrap.current;
    if (!canvas || !box) return;
    const st = stage(canvas, SPACE, 0.75);
    if (!st) return done.current();
    const vw = () => window.innerWidth;
    const vh = () => window.innerHeight;
    target.current = [vw() / 2, vh() * 0.45];
    const beam: [number, number] = [...target.current];
    const move = (e: PointerEvent) => {
      target.current = [e.clientX, e.clientY];
    };
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerdown", move);
    const rest: Record<string, number> = {};
    let open = 0;
    const stop = loop(
      st,
      (t, dt) => {
        // the beam follows the finger with a little weight
        const k = 1 - Math.pow(0.0008, dt);
        beam[0] += (target.current[0] - beam[0]) * k;
        beam[1] += (target.current[1] - beam[1]) * k;
        open = leavingRef.current ? Math.max(0, open - dt * 2.5) : Math.min(1, open + dt * 1.6);
        if (leavingRef.current && open === 0) return done.current();
        const radius = Math.min(vw(), vh()) * 0.24;
        box.style.setProperty("--bx", `${beam[0]}px`);
        box.style.setProperty("--by", `${beam[1]}px`);
        box.style.setProperty("--br", `${radius}px`);
        box.style.setProperty("--open", String(open));
        for (const c of CONSTELLATIONS) {
          if (foundRef.current.includes(c.id)) continue;
          rest[c.id] = lit(c, beam, vw(), vh()) ? (rest[c.id] ?? 0) + dt : 0;
          if (rest[c.id] > DWELL) {
            const next = [...foundRef.current, c.id];
            foundRef.current = next;
            setFound(next);
            setFresh(c.id);
            try {
              sessionStorage.setItem(FOUND, JSON.stringify(next));
            } catch {
              /* ignore */
            }
          }
        }
        const kx = st.size[0] / vw();
        st.draw({ uTime: t, uBeam2: [beam[0] * kx, beam[1] * kx], uRadius: radius * kx, uOpen: open });
      },
      { fps: 60 },
    );
    return () => {
      stop();
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerdown", move);
      st.dispose();
    };
  }, []);

  const [vw, vh] = vp;
  const shown = fresh ? CONSTELLATIONS.find((c) => c.id === fresh) : null;
  const drink = shown ? COCKTAILS.find((x) => x.id === shown.drink) : null;
  return (
    <div className="flashlight" ref={wrap} role="dialog" aria-modal="true" aria-label={tr ? "El feneri" : "Torch"}>
      <canvas ref={ref} className="flash-sky" aria-hidden />
      {vw > 0 &&
        CONSTELLATIONS.map((c) => {
          const stars = starsOf(c, vw, vh);
          const got = found.includes(c.id);
          return (
            <svg key={c.id} className={`flash-stars ${got ? "found" : ""}`} viewBox={`0 0 ${vw} ${vh}`} aria-hidden>
              {c.lines.map(([a, b], i) => (
                <line key={i} x1={stars[a][0]} y1={stars[a][1]} x2={stars[b][0]} y2={stars[b][1]} pathLength={1} style={{ animationDelay: `${i * 0.12}s` }} />
              ))}
              {stars.map(([x, y], i) => (
                <g key={i}>
                  <circle cx={x} cy={y} r={6} className="glow" />
                  <circle cx={x} cy={y} r={2.2} className="core" />
                </g>
              ))}
            </svg>
          );
        })}
      <div className="flash-ui">
        <p className="flash-hint">
          {found.length === CONSTELLATIONS.length
            ? tr
              ? "Üç takımyıldızı da buldun."
              : "You found all three constellations."
            : tr
              ? `Işığı gezdir: gökte ${CONSTELLATIONS.length - found.length} kadeh saklı.`
              : `Move the light: ${CONSTELLATIONS.length - found.length} glasses hide in the sky.`}
        </p>
        <button className="btn ghost flash-off" onClick={close}>
          {tr ? "Işıkları aç" : "Lights on"}
        </button>
      </div>
      {shown && drink && (
        // the card opens on the other half of the sky from the constellation it names
        <div className={`flash-card ${shown.at[1] > 0.5 ? "top" : ""}`} role="status" key={shown.id}>
          <span className="eyebrow">{pick(shown.name)}</span>
          <b lang={nameLang(drink.name)}>{pick(drink.name)}</b>
          <Link href={`/cocktails/${drink.id}`} className="btn" onClick={() => document.documentElement.classList.remove("atmos-lock")}>
            {tr ? "Tarife git" : "See the recipe"} →
          </Link>
        </div>
      )}
    </div>
  );
}
