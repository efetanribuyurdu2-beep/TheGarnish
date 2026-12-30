"use client";

import { useEffect, useRef, useState } from "react";
import { analyse } from "@/core/balance";
import { ingredientById } from "@/core/data/ingredients";
import type { Cocktail, Part, WorldId } from "@/core/types";
import type { Measure, Step } from "@/lib/guide";
import { inUnit, type Unit } from "@/lib/units";
import { DRINK } from "@/lib/stage/assets";
import { mixOf, type Fill, type Mix } from "@/lib/stage/bench";
import { makingScene, type Making } from "@/lib/stage/scenes";
import { currentScene, setScene } from "@/lib/stage/store";
import { useBench } from "@/lib/stage/useBench";

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

const HOLDS = { shaker: "shaker", mixing: "mixing", blender: "jug", pan: "jug" } as const;
/** ice in what the drink is mixed in: a glass two-thirds full, the top of a shaker's */
const PIECES = 6;

/** The jigger's cups, or the jug, as the bench fills them; `ml` of the drink go in with each. */
function fillsOf(m: Measure, unit: Unit, lang: "tr" | "en"): Fill[] {
  if (m.kind === "jug") return [{ vessel: "jug", part: (m.ml / (Math.ceil(m.ml / 250) * 250)) * 0.92, ml: m.ml, label: inUnit(m.ml, unit, lang) }];
  if (m.kind !== "jigger") return [];
  return m.fills.map((f) => ({ vessel: `jig${f.cup}`, part: f.fill, ml: f.cup * f.fill * f.times, label: `${f.times > 1 ? `${f.times} × ` : ""}${inUnit(f.cup * f.fill, unit, lang)}` }));
}

/**
 * Guided Making on the bar: at each step the glass holds what has gone in so far. The step's own bottle comes forward and
 * fills the jigger to its line, the jigger is emptied into the world's shaker or the mixing glass; the shaker is shaken and
 * the spoon turns while the timer runs; then it is strained, and the finished drink takes its place at the end.
 */
export function useMaking(c: Cocktail, steps: Step[], i: number, world: WorldId, running: boolean, unit: Unit, lang: "tr" | "en", top: number) {
  const [poured, setPoured] = useState(-1); // the step whose pour is done
  const step = steps[Math.min(i, steps.length - 1)];
  const prep = steps[0].kind === "prep" ? steps[0] : null;
  const into = steps.find((s) => s.kind === "pour" && s.into !== "glass");
  const tool = into?.kind === "pour" && into.into !== "glass" ? HOLDS[into.into] : null;
  const strainAt = steps.findIndex((s) => s.kind === "strain");
  // over a pan there is no straining: once it is warm the drink is in its glass
  const inGlass = !tool || (strainAt >= 0 && i >= strainAt);
  const k = inGlass ? 1 : (prep?.perRound ?? 1);
  const of = (id: string): Part | undefined => c.parts.find((p) => p.id === id);

  // what is in the glass when this step begins, or once its bottle has poured
  const parts: Part[] = [];
  for (const [n, s] of steps.entries()) {
    if (n > i || s.kind !== "pour" || (n === i && poured !== i)) continue;
    const p = of(s.id);
    if (p) parts.push({ ...p });
  }
  const end = step.kind === "prep" || step.kind === "garnish" || step.kind === "serve" || step.kind === "repeat";
  const picture = !!DRINK[c.id];
  const iced = steps.slice(0, i + 1).some((s) => s.kind === "ice");
  const strained = tool && strainAt >= 0 && i >= strainAt;
  const toolGlass = tool === "shaker" ? `tin-${world}` : (tool ?? c.glass);
  const whole = analyse(c.parts, c.method).finalVolume;
  const look = mixOf({
    glass: end || inGlass ? c.glass : toolGlass,
    ice: end || strained ? c.ice : iced ? (tool && !inGlass ? (tool === "jug" ? "crushed" : "cube") : c.ice) : "none",
    garnish: step.kind === "garnish" || step.kind === "serve" || step.kind === "prep" ? c.garnish : "none",
    parts: end || step.kind === "strain" ? c.parts : parts,
    method: c.method,
    ml: end || (strained && (i > strainAt || poured === i)) ? whole : step.kind === "strain" ? 0 : parts.reduce((s, p) => s + p.ml, 0) * k,
  });
  if (!end && !inGlass) look.n = look.ice === "cube" ? PIECES : 2;
  const live = !(end && picture);
  const bench = useBench(live ? look : null);

  const measured = step.kind === "pour" && (step.measure.kind === "jigger" || step.measure.kind === "jug");
  const shaken = step.kind === "work" && tool === "shaker";
  const at: Making["at"] = step.kind === "prep" ? "ready" : measured ? "measure" : step.kind === "pour" ? "pour" : shaken ? "shake" : step.kind === "strain" ? "strain" : "glass";
  const jug = step.kind === "pour" && step.measure.kind === "jug";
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
    setScene(makingScene(c.id, ids, world, { front, live, at, tool, jug, top }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.id, ids.join(), world, front, live, at, tool, jug, top]);

  // the pour of this step happens by itself when the step comes
  useEffect(() => setPoured(-1), [steps]);
  useEffect(() => {
    if (!bench || poured === i || (step.kind !== "pour" && step.kind !== "strain")) return;
    let on = true;
    void (async () => {
      if (step.kind === "strain") {
        if (tool !== "shaker") await bench.hold({ ...look, glass: toolGlass, ice: tool === "jug" ? "none" : "cube", n: PIECES, garnish: "none", vol: Math.min(420, whole * (prep?.perRound ?? 1)) });
        await wait(700);
        if (on && (await bench.strain(whole, look.color)) && on) setPoured(i);
        return;
      }
      await wait(450);
      const p = of(step.id);
      if (!on) return;
      if (p && p.ml > 0) {
        const drop = { ...p, ml: 0 };
        const add = (ml: number) => {
          drop.ml += ml / k;
          const a = analyse([...parts, drop], c.method);
          if (c.method !== "layer") bench.live.liquid(a.color, a.opaque);
          else bench.live.bands = [...parts, drop].filter((q) => q.ml > 3).map((q) => [ingredientById(q.id)?.color ?? "#fff", q.ml]);
        };
        if (measured) {
          if (!(await bench.measure(`b-${p.id}`, fillsOf(step.measure, unit, lang), add))) return;
        } else await bench.pour(`b-${p.id}`, p.ml * k, add);
      }
      if (on) setPoured(i);
    })();
    return () => {
      on = false;
      bench.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bench, i, steps, unit]);

  // shaken or stirred for as long as the timer runs; a stir in the glass has no timer
  const go = useRef(running);
  go.current = running;
  const stirs = step.kind === "work" && step.method !== "layer" && step.method !== "heat" && step.method !== "blend" && !shaken;
  useEffect(() => {
    if (!bench) return;
    const t = setTimeout(() => bench.spooned(stirs), stirs ? 260 : 0);
    return () => clearTimeout(t);
  }, [bench, stirs, i]);
  useEffect(() => {
    if (!bench || step.kind !== "work" || step.method === "layer" || step.method === "heat") return;
    const kind = shaken ? "shake" : step.method === "blend" ? "blend" : step.method === "swizzle" ? "swizzle" : "stir";
    if (step.seconds === 0) void wait(600).then(() => bench.work("stir", 1900));
    else if (running) void bench.work(kind, 200000, () => go.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bench, i, running, step]);
}
export type { Mix };
