"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { roomOf, roomUrl } from "@/lib/stage/assets";
import { Stage } from "@/lib/stage/engine";
import { currentScene, onScene, setEngine } from "@/lib/stage/store";
import { usePrefs } from "@/lib/prefs";
import type { WorldId } from "@/core/types";

/** which kind of page stands in front of the room: how much of it shows */
export function roomKind(path: string): "home" | "drink" | "lab" | "page" {
  if (path === "/") return "home";
  if (/^\/(cocktails|cellar|r|kart)\/[^/]+$/.test(path)) return "drink";
  if (["/concierge", "/rehber", "/season", "/book", "/secret", "/ustalik", "/bar", "/party", "/collection", "/shot", "/glass-ice", "/lineage", "/offline"].includes(path)) return "drink";
  if (path === "/atelier") return "lab";
  return "page";
}
/** a tap on these is theirs, not the bar's */
const BUSY = "a,button,input,select,textarea,label,summary,dialog,[role=dialog],[data-solid]";

/** ?fps=1: the frames a second of this very phone, and how sharp the room is drawn on it */
function meter(e: Stage): () => void {
  const out = document.createElement("output");
  out.className = "fps";
  document.body.append(out);
  let raf = 0;
  let from = 0;
  let last = 0;
  let n = 0;
  let worst = 0;
  const f = (t: number) => {
    raf = requestAnimationFrame(f);
    if (last) worst = Math.max(worst, t - last);
    last = t;
    if (!from) from = t;
    else n++;
    if (t - from < 1000) return;
    out.textContent = `${Math.round((n * 1000) / (t - from))} fps · ${Math.round(worst)} ms · ${e.canvas.width}×${e.canvas.height}${e.pace.step ? ` · ${e.pace.step}` : ""}`;
    from = t;
    n = worst = 0;
  };
  raf = requestAnimationFrame(f);
  return () => {
    cancelAnimationFrame(raf);
    out.remove();
  };
}

/**
 * The world's room, behind every page (src/lib/stage/engine.ts). The server draws its picture, so the first paint is
 * already the room; the canvas takes over once it can and the things on the bar follow.
 */
export function Room({ world, path, off, covered }: { world: WorldId; path: string; off: boolean; covered: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [engine, set] = useState<Stage | null>(null);
  const { palette, lang } = usePrefs();
  // an ordinary page that sets a drink on the bar is lit like a drink's own page (the fortune, once its card has turned)
  const at = useSyncExternalStore(onScene, () => currentScene().at, () => "page");
  const kind = roomKind(path) === "page" && at === "drink" ? "drink" : roomKind(path);
  const look = roomOf(world, palette);

  useEffect(() => {
    const e = new Stage(root.current!, box.current!, canvas.current!, bar.current!, document.documentElement.dataset.world as WorldId);
    set(e);
    setEngine(e);
    let from: [number, number] | null = null;
    const down = (ev: PointerEvent) => (from = ev.isPrimary ? [ev.clientX, ev.clientY] : null);
    const free = (ev: Event) => ev.target instanceof Element && !ev.target.closest(BUSY);
    const click = (ev: MouseEvent) => {
      if (!e.tappable || !free(ev) || !from || Math.hypot(ev.clientX - from[0], ev.clientY - from[1]) > 12) return;
      const s = e.hit(ev.clientX, ev.clientY);
      if (s) e.tap(s);
    };
    const over = (ev: PointerEvent) => {
      if (ev.pointerType !== "mouse") return;
      document.documentElement.classList.toggle("on-bar", e.tappable && free(ev) && !!e.hit(ev.clientX, ev.clientY));
    };
    window.addEventListener("pointerdown", down);
    window.addEventListener("click", click);
    window.addEventListener("pointermove", over, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("click", click);
      window.removeEventListener("pointermove", over);
      setEngine(null);
      e.destroy();
    };
  }, []);
  useEffect(() => {
    void engine?.room(world, look);
  }, [engine, world, look]);
  useEffect(() => engine?.lights(!off), [engine, off]);
  useEffect(() => (engine && /[?&]fps=1\b/.test(location.search) ? meter(engine) : undefined), [engine]);
  useEffect(() => engine?.speak(lang), [engine, lang]);
  // while the entry stands over it (its own rooms are drawn there) nothing is drawn here; it hands over a lit room
  const was = useRef(covered);
  useEffect(() => {
    engine?.sleep(covered);
    if (engine && was.current && !covered && !off) engine.arrive();
    was.current = covered;
  }, [engine, covered, off]);

  return (
    <div ref={root} className="room" data-room={kind} aria-hidden>
      <div ref={box} className="room-box">
        <picture className="room-pic" key={look}>
          <source media="(min-width: 860px)" srcSet={roomUrl(look, "d")} width={1600} height={1000} />
          <img src={roomUrl(look, "p")} alt="" width={760} height={1640} fetchPriority="high" />
        </picture>
        <canvas ref={canvas} className="room-gl" />
        <div ref={bar} className="room-bar" />
      </div>
      <div className="room-veil" />
    </div>
  );
}
