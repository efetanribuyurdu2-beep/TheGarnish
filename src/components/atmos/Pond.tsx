"use client";

import { useEffect, useRef } from "react";
import { loop, stage } from "@/lib/atmos/gl";
import { DROPS, POND } from "@/lib/atmos/pond";

/** Where the water starts, as a share of the screen's height from the top. */
const TOP = 0.58;

/**
 * Boreal's lake (pond.ts): fixed at the foot of the screen, behind the page. A tap anywhere drops a ring where the
 * finger is (above the water line, where the finger's line meets the water); a drag trails rings; now and then a
 * flake lands on its own. Pointer events are read from the window, passively: the page under it stays the page.
 */
export function Pond({ onGiveUp }: { onGiveUp: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const st = stage(canvas, POND, 0.5);
    if (!st) return onGiveUp();
    const drops = new Float32Array(DROPS * 3).fill(-1);
    const power = new Float32Array(DROPS);
    let next = 0;
    let now = 0;
    const drop = (clientX: number, clientY: number, p: number) => {
      const r = canvas.getBoundingClientRect();
      const k = st.size[0] / Math.max(1, r.width);
      const top = r.height * TOP;
      // above the water: the ring starts where the finger's line meets the water, a little in
      const y = clientY - r.top < top ? top + 18 + Math.random() * 40 : clientY - r.top;
      drops.set([(clientX - r.left) * k, y * k, now], next * 3);
      power[next] = p;
      next = (next + 1) % DROPS;
    };
    let lastTrail = 0;
    let touched = -10;
    const down = (e: PointerEvent) => {
      touched = now;
      drop(e.clientX, e.clientY, 1);
    };
    const move = (e: PointerEvent) => {
      if (!e.buttons && e.pointerType === "mouse") return;
      if (now - lastTrail < 0.12) return;
      lastTrail = touched = now;
      drop(e.clientX, e.clientY, 0.55);
    };
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    let flake = 1.5;
    const stop = loop(
      st,
      (t) => {
        now = t;
        // a flake lands on its own every few seconds, softly
        if (t > flake) {
          const r = canvas.getBoundingClientRect();
          drop(r.left + Math.random() * r.width, r.top + r.height * (TOP + 0.05 + Math.random() * 0.38), 0.35);
          flake = t + 2.5 + Math.random() * 3.5;
        }
        st.draw({ uTime: t, uTop: TOP, uDrops3: drops, uPower1: power });
      },
      // 30 frames a second while the lake is still, 60 while rings from a finger spread
      { fps: () => (now - touched < 5 ? 60 : 30), onGiveUp },
    );
    // the first frames fade in
    canvas.classList.add("on");
    return () => {
      stop();
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      st.dispose();
    };
  }, [onGiveUp]);
  return <canvas ref={ref} className="atmos atmos-pond" aria-hidden />;
}
