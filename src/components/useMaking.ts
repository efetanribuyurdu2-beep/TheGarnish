"use client";

import { useEffect, useRef, useState } from "react";
import { analyse } from "@/core/balance";
import { ingredientById } from "@/core/data/ingredients";
import type { Cocktail, Part, WorldId } from "@/core/types";
import type { Step } from "@/lib/guide";
import { DRINK } from "@/lib/stage/assets";
import { mixOf, type Mix } from "@/lib/stage/bench";
import { makingScene } from "@/lib/stage/scenes";
import { currentScene, setScene } from "@/lib/stage/store";
import { useBench } from "@/lib/stage/useBench";

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

/**
 * Guided Making on the bar: at each step the glass holds what has gone in so far, the step's own bottle comes forward
 * and pours, the shaker is shaken while the timer runs, and the finished drink takes its place at the end.
 */
export function useMaking(c: Cocktail, steps: Step[], i: number, world: WorldId, running: boolean) {
  const [poured, setPoured] = useState(-1); // the step whose bottle has already poured
  const step = steps[Math.min(i, steps.length - 1)];
  const prep = steps[0].kind === "prep" ? steps[0] : null;
  const inGlass = !steps.some((s) => s.kind === "strain") && !steps.some((s) => s.kind === "work" && s.method === "heat");
  const strained = steps.slice(0, i + 1).some((s) => s.kind === "strain");
  const k = inGlass || strained ? 1 : (prep?.perRound ?? 1);
  const of = (id: string): Part | undefined => c.parts.find((p) => p.id === id);

  // what is in the glass when this step begins, or once its bottle has poured
  const parts: Part[] = [];
  for (const [n, s] of steps.entries()) {
    if (n > i || s.kind !== "pour" || (n === i && poured !== i)) continue;
    const p = of(s.id);
    if (p) parts.push({ ...p, ml: p.ml });
  }
  const end = step.kind === "prep" || step.kind === "garnish" || step.kind === "serve" || step.kind === "repeat";
  const picture = !!DRINK[c.id];
  const iced = steps.slice(0, i + 1).some((s) => s.kind === "ice");
  const whole = parts.length === c.parts.length;
  const glass = inGlass || strained || end ? c.glass : "beaker";
  const look = mixOf({
    glass,
    ice: end ? c.ice : strained ? c.ice : iced ? (inGlass ? c.ice : "cube") : "none",
    garnish: step.kind === "garnish" || step.kind === "serve" || step.kind === "prep" ? c.garnish : "none",
    parts: end ? c.parts : parts,
    method: c.method,
    ml: end || (strained && whole) ? analyse(c.parts, c.method).finalVolume : parts.reduce((s, p) => s + p.ml, 0) * k,
  });
  const live = !(end && picture);
  const bench = useBench(live ? look : null);

  const front = step.kind === "pour" ? step.id : null;
  const ids = c.parts.map((p) => p.id);
  const before = useRef<ReturnType<typeof currentScene> | null>(null);
  useEffect(() => {
    before.current = currentScene();
    const y = window.scrollY;
    document.documentElement.classList.add("making");
    window.scrollTo({ top: 0, behavior: "instant" });
    return () => {
      document.documentElement.classList.remove("making");
      window.scrollTo({ top: y, behavior: "instant" });
      if (before.current) setScene(before.current);
    };
  }, []);
  useEffect(() => {
    setScene(makingScene(c.id, ids, world, front, live));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.id, ids.join(), world, front, live]);

  // the bottle pours by itself when its step comes
  useEffect(() => setPoured(-1), [steps]);
  useEffect(() => {
    if (!bench || step.kind !== "pour" || poured === i) return;
    const p = of(step.id);
    let on = true;
    void (async () => {
      await wait(650);
      if (!on) return;
      if (p && p.ml > 0) {
        const drop = { ...p, ml: 0 };
        await bench.pour(`b-${p.id}`, p.ml * k, (ml) => {
          drop.ml += ml / k;
          const a = analyse([...parts, drop], c.method);
          if (c.method !== "layer") bench.live.liquid(a.color, a.opaque);
          else bench.live.bands = [...parts, drop].filter((q) => q.ml > 3).map((q) => [ingredientById(q.id)?.color ?? "#fff", q.ml]);
        });
      }
      if (on) setPoured(i);
    })();
    return () => {
      on = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bench, i, steps]);

  // shaken or stirred for as long as the timer runs; a stir in the glass has no timer
  const go = useRef(running);
  go.current = running;
  useEffect(() => {
    if (!bench || step.kind !== "work" || step.method === "layer" || step.method === "heat") return;
    const hard = step.method === "shake" || step.method === "dryshake" || step.method === "blend";
    if (step.seconds === 0) void wait(500).then(() => bench.work("stir", 1700));
    else if (running) void bench.work(hard ? "shake" : "stir", 200000, () => go.current);
  }, [bench, i, running, step]);
}
export type { Mix };
