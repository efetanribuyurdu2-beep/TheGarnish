"use client";

import { useEffect, useRef } from "react";
import type { WorldId } from "@/core/types";

/**
 * The back button, left of the logo on every page but home: a "‹" drawn in the
 * world's hand (Art Deco octagon, kilim steps, an orbit, marquee bulbs, a brush
 * stroke in a hanko, an alchemical triangle, bamboo, an ice crystal, a majolica
 * tile). Colours come from the world's tokens: currentColor is --accent, .bk-2 is
 * --accent2.
 */
export function BackGlyph({ world }: { world: WorldId }) {
  return (
    <svg className="back-glyph" viewBox="0 0 36 36" width="36" height="36" aria-hidden>
      {GLYPH[world]}
    </svg>
  );
}

const S = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;

const GLYPH: Record<WorldId, React.ReactNode> = {
  // Art Deco: an octagon and a double chevron
  maison: (
    <>
      <path {...S} d="M12.5 3.5 H23.5 L32.5 12.5 V23.5 L23.5 32.5 H12.5 L3.5 23.5 V12.5 Z" strokeWidth="0.8" opacity="0.75" />
      <path {...S} d="M20.5 11 L13.5 18 L20.5 25" strokeWidth="1.7" />
      <path {...S} d="M24.5 11 L17.5 18 L24.5 25" strokeWidth="0.8" opacity="0.6" />
    </>
  ),
  // kilim: a stepped chevron in a woven diamond
  anatolia: (
    <>
      <path {...S} d="M18 2.5 L33.5 18 L18 33.5 L2.5 18 Z" strokeWidth="0.9" opacity="0.7" />
      <path {...S} d="M21.5 10 H19 V12.6 H16.4 V15.3 H13.8 V20.7 H16.4 V23.4 H19 V26 H21.5" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter" />
      <path className="bk-2" d="M23.2 18 L25.2 16 L27.2 18 L25.2 20 Z" />
    </>
  ),
  // an orbit and a chevron with a star at its point
  cosmos: (
    <>
      <ellipse {...S} cx="18" cy="18" rx="15.5" ry="8.5" transform="rotate(-22 18 18)" strokeWidth="0.7" opacity="0.55" />
      <path {...S} d="M21.5 10.5 L14 18 L21.5 25.5" strokeWidth="3.6" opacity="0.18" />
      <path {...S} d="M21.5 10.5 L14 18 L21.5 25.5" strokeWidth="1.6" />
      <circle cx="12.6" cy="18" r="1.7" fill="currentColor" />
    </>
  ),
  // a marquee arrow made of bulbs, in a brass frame
  jazz: (
    <>
      <rect {...S} x="3.5" y="6.5" width="29" height="23" rx="2.5" strokeWidth="0.9" opacity="0.75" />
      {[
        [21, 11.5], [18.2, 14], [15.4, 16.5], [12.6, 18], [15.4, 19.5], [18.2, 22], [21, 24.5],
        [16.6, 18], [20.4, 18], [24.2, 18],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.35" fill="currentColor" />
      ))}
    </>
  ),
  // a brush stroke in a hanko square
  sakura: (
    <>
      <rect {...S} x="4.5" y="4.5" width="27" height="27" rx="3.5" strokeWidth="1.3" opacity="0.8" />
      <path d="M22.6 8.6 C19.4 12.6 16.6 15.6 13 18.1 C16.8 20.2 19.6 23.4 22.9 27.6 C21.6 27.9 20.4 26.8 19 25.2 C17.2 23 15.1 20.6 11.9 19 C11.2 18.6 11.3 17.7 12 17.3 C15.6 15 18.8 12 21.6 8.6 Z" fill="currentColor" />
    </>
  ),
  // a riveted brass ring and the alchemical triangle
  alchemist: (
    <>
      <circle {...S} cx="18" cy="18" r="15" strokeWidth="1" opacity="0.75" />
      {[[18, 3], [33, 18], [18, 33], [3, 18]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.3" fill="currentColor" />
      ))}
      <path {...S} d="M11.5 18 L23 11.2 V24.8 Z" strokeWidth="1.5" />
      <path {...S} d="M17.5 14.5 V21.5" strokeWidth="1" opacity="0.75" />
    </>
  ),
  // two lengths of bamboo, bound with rope
  tiki: (
    <>
      <circle {...S} cx="18" cy="18" r="15.5" strokeWidth="1.1" strokeDasharray="2.2 1.8" opacity="0.7" />
      <path {...S} d="M22 10 L14 18 L22 26" strokeWidth="3.4" />
      <path d="M17.2 12.6 L19.4 14.8 M17.2 23.4 L19.4 21.2" stroke="var(--bg)" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      <circle className="bk-2" cx="14" cy="18" r="1.6" />
    </>
  ),
  // a chevron grown into an ice crystal, in a hexagon
  boreal: (
    <>
      <path {...S} d="M18 2.8 L31.2 10.4 V25.6 L18 33.2 L4.8 25.6 V10.4 Z" strokeWidth="0.8" opacity="0.7" />
      <path {...S} d="M22 10 L14 18 L22 26" strokeWidth="1.5" />
      <path {...S} d="M18 14 L18.4 11 M18 14 L21 13.6 M18 22 L18.4 25 M18 22 L21 22.4" strokeWidth="1" />
      <path {...S} d="M14 18 H10.5 M11.6 16.4 L10.5 18 L11.6 19.6" strokeWidth="0.9" opacity="0.8" />
    </>
  ),
  // a majolica tile: quarter circles in its corners, a cobalt chevron
  riviera: (
    <>
      <rect {...S} x="4" y="4" width="28" height="28" rx="2" strokeWidth="1" opacity="0.8" />
      <path {...S} d="M4 10 A6 6 0 0 0 10 4 M26 4 A6 6 0 0 0 32 10 M32 26 A6 6 0 0 0 26 32 M10 32 A6 6 0 0 0 4 26" strokeWidth="0.8" opacity="0.65" />
      <path className="bk-2 line" d="M21 11 L14 18 L21 25" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
};

/**
 * On an iPhone home-screen app there is no browser to swipe back with: a drag from
 * the left edge brings the world's "‹" in after the finger, and going far enough
 * goes back. In a browser tab the browser's own gesture does this, so nothing is added.
 */
export function EdgeSwipe({ world, onBack, enabled }: { world: WorldId; onBack: () => void; enabled: boolean }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (!standalone || !enabled) return;
    const EDGE = 24;
    const FAR = 90;
    let x0 = -1;
    let y0 = 0;
    let dx = 0;
    const show = (p: number) => el.current?.style.setProperty("--pull", String(p));
    const start = (e: TouchEvent) => {
      const t = e.touches[0];
      if (e.touches.length !== 1 || t.clientX > EDGE) return;
      x0 = t.clientX;
      y0 = t.clientY;
      dx = 0;
    };
    const move = (e: TouchEvent) => {
      if (x0 < 0) return;
      const t = e.touches[0];
      dx = t.clientX - x0;
      if (Math.abs(t.clientY - y0) > 60 && Math.abs(t.clientY - y0) > dx) {
        x0 = -1; // a scroll, not a swipe
        show(0);
        return;
      }
      show(Math.max(0, Math.min(1, dx / FAR)));
    };
    const end = () => {
      if (x0 >= 0 && dx >= FAR) onBack();
      x0 = -1;
      show(0);
    };
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchmove", move, { passive: true });
    window.addEventListener("touchend", end);
    window.addEventListener("touchcancel", end);
    return () => {
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", end);
      window.removeEventListener("touchcancel", end);
    };
  }, [enabled, onBack]);
  return (
    <div className="edge-back" ref={el} aria-hidden>
      <BackGlyph world={world} />
    </div>
  );
}
