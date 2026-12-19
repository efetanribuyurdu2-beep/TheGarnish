"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { loop, stage } from "@/lib/atmos/gl";
import { VELVET } from "@/lib/atmos/velvet";
import { TRANSIT_IN, TRANSIT_OUT } from "@/lib/prefs";
import { usePrefs } from "@/lib/prefs";

import { CURTAIN_KEY as CURTAIN_SEEN } from "@/lib/atmos/boot";

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** The hem's swing: a damped spring pushed by how fast the curtains move. Returns the new [position, velocity]. */
function swing(pos: number, vel: number, push: number, dt: number): [number, number] {
  const k = 38, c = 5.5;
  vel += (-k * pos - c * vel + push) * dt;
  pos += vel * dt;
  return [Math.max(-1.2, Math.min(1.2, pos)), vel];
}

type Drive = { open: () => number; touch?: () => [number, number, number] };

function useCloth(ref: React.RefObject<HTMLCanvasElement | null>, drive: React.RefObject<Drive>, onDone?: () => void) {
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const st = stage(canvas, VELVET, 0.75);
    if (!st) return onDone?.();
    let sway = 0;
    let vel = 0;
    let prev = drive.current.open();
    let first = true;
    const stop = loop(
      st,
      (t, dt) => {
        const open = drive.current.open();
        // the hem lags behind: the faster the panels move, the harder it swings
        const speed = (open - prev) / Math.max(dt, 1e-3);
        prev = open;
        [sway, vel] = swing(sway, vel, -speed * 9, dt);
        const [tx, ty, press] = drive.current.touch?.() ?? [0, 0, 0];
        const k = st.size[0] / Math.max(1, canvas.clientWidth);
        st.draw({ uTime: t, uOpen: open, uSway: sway, uTouch2: [tx * k, ty * k], uPress: press });
        if (first) {
          // drawn: the page's velvet cover (html.perde, boot.ts) can go
          first = false;
          canvas.classList.add("on");
          document.documentElement.classList.remove("perde");
        }
      },
      { fps: 60, onGiveUp: onDone },
    );
    return () => {
      stop();
      st.dispose();
    };
    // the stage is made once; what drives it is read from refs each frame
  }, []);
}

/** In the transition into Jazz (WorldTransition): the panels close over the cover, then draw aside for the reveal. */
export function VelvetTransition({ phase }: { phase: "in" | "out" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const since = useRef({ phase, at: 0 });
  useEffect(() => {
    since.current = { phase, at: performance.now() };
    try {
      sessionStorage.setItem(CURTAIN_SEEN, "1");
    } catch {
      /* ignore */
    }
  }, [phase]);
  const drive = useRef<Drive>({
    open: () => {
      const { phase: p, at } = since.current;
      if (!at) return 1;
      const ms = performance.now() - at;
      // the CSS curtains' timing: close over the cover, wait 150 ms, open over the reveal
      if (p === "in") return 1 - ease(Math.min(1, ms / TRANSIT_IN));
      return ease(Math.max(0, Math.min(1, (ms - 150) / (TRANSIT_OUT - 150))));
    },
  });
  useCloth(ref, drive);
  return <canvas ref={ref} className="atmos atmos-velvet in-wt" aria-hidden />;
}

/**
 * The Jazz home page's intro, once a visit: the curtains are closed when the page opens. Drag them apart (the cloth
 * follows the finger and gives where it is pressed), tap to open them, or wait: they open by themselves.
 */
export function VelvetIntro({ onGone }: { onGone: () => void }) {
  const { lang } = usePrefs();
  const tr = lang === "tr";
  const ref = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const state = useRef({ done: false, open: 0, target: -1, from: 0, at: 0, drag: null as null | { x: number; open: number }, touch: [0, 0] as [number, number], press: 0 });
  const [hint, setHint] = useState(true);
  const gone = useRef(onGone);
  gone.current = onGone;

  const drive = useRef<Drive>({
    open: () => {
      const s = state.current;
      if (s.target >= 0) {
        const k = Math.min(1, (performance.now() - s.at) / 1300);
        s.open = s.from + (s.target - s.from) * ease(k);
        if (k >= 1 && s.target === 1 && !s.done) {
          s.done = true;
          setTimeout(() => gone.current(), 0);
        }
      }
      return s.open;
    },
    touch: () => {
      const s = state.current;
      s.press += ((s.drag ? 1 : 0) - s.press) * 0.12;
      return [s.touch[0], s.touch[1], s.press];
    },
  });
  useCloth(ref, drive, onGone);

  useEffect(() => {
    try {
      sessionStorage.setItem(CURTAIN_SEEN, "1");
    } catch {
      /* ignore */
    }
    const el = box.current!;
    const s = state.current;
    const openNow = () => {
      if (s.target === 1) return;
      s.from = s.open;
      s.target = 1;
      s.at = performance.now();
      setHint(false);
    };
    const auto = setTimeout(openNow, 3200);
    const down = (e: PointerEvent) => {
      clearTimeout(auto);
      s.drag = { x: e.clientX, open: s.open };
      s.touch = [e.clientX, e.clientY];
      s.target = -1;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      s.touch = [e.clientX, e.clientY];
      if (!s.drag) return;
      // a drag away from the middle parts the curtains
      const w = window.innerWidth;
      const pulled = Math.abs(e.clientX - w / 2) - Math.abs(s.drag.x - w / 2);
      s.open = Math.max(0, Math.min(0.95, s.drag.open + pulled / (w * 0.45)));
      if (s.open > 0.08) setHint(false);
    };
    const up = () => {
      if (!s.drag) return;
      s.drag = null;
      // a tap, or a pull a third of the way: they open the rest by themselves
      openNow();
    };
    const key = (e: KeyboardEvent) => (e.key === "Escape" || e.key === "Enter" || e.key === " ") && openNow();
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    window.addEventListener("keydown", key);
    return () => {
      clearTimeout(auto);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      window.removeEventListener("keydown", key);
    };
  }, []);

  return createPortal(
    <div className="velvet-intro" ref={box} role="button" tabIndex={0} aria-label={tr ? "Perdeyi aç" : "Open the curtains"}>
      <canvas ref={ref} className="atmos atmos-velvet" aria-hidden />
      <p className={`velvet-hint ${hint ? "" : "gone"}`}>{tr ? "Perdeyi parmağınla arala" : "Part the curtains with your finger"}</p>
    </div>,
    document.body,
  );
}
