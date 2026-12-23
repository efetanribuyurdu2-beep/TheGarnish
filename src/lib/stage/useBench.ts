"use client";

import { useEffect, useRef, useState } from "react";
import { Bench, type Mix } from "@/lib/stage/bench";
import { whenEngine } from "@/lib/stage/store";

/** A glass to fill on the bar, kept as `mix` says. The page's scene must hold `{ k: "glass", t: "live" }`. */
export function useBench(mix: Mix | null): Bench | null {
  const [bench, set] = useState<Bench | null>(null);
  const now = useRef<Bench | null>(null);
  const on = !!mix;
  useEffect(() => {
    if (!on) return;
    const off = whenEngine((e) => {
      const b = new Bench(e);
      if (!b.live.ok) return b.destroy();
      now.current = b;
      set(b);
    });
    return () => {
      off();
      now.current?.destroy();
      now.current = null;
      set(null);
    };
  }, [on]);
  const key = JSON.stringify(mix);
  useEffect(() => {
    if (bench && mix) void bench.set(mix);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bench, key]);
  return bench;
}
