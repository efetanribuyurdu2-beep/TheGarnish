"use client";

import { useCallback, useEffect, useState } from "react";
import { atmosOK } from "@/lib/atmos/gl";
import { CURTAIN_KEY } from "@/lib/atmos/boot";
import { Pond } from "@/components/atmos/Pond";
import { VelvetIntro } from "@/components/atmos/Velvet";
import type { WorldId } from "@/core/types";

/**
 * The world's atmosphere (roadmap: the worlds' effects, pilot Dec 2026): Boreal's lake behind the home page, and
 * Jazz's curtains over it the first time this visit (Cosmos's flashlight is a button on its home page). Mounted only
 * after hydration and only where the browser can run it (gl.ts atmosOK); hidden while a world transition plays;
 * gone for the rest of the visit if the device proves too slow.
 */
export function Atmos({ world, path, off }: { world: WorldId; path: string; off: boolean }) {
  const [ok, setOk] = useState(false);
  const [curtain, setCurtain] = useState(false);
  useEffect(() => {
    const can = atmosOK();
    setOk(can);
    // the boot script closed the curtains before paint: open them with cloth where it can be drawn, else at once
    const closed = document.documentElement.classList.contains("perde");
    if (closed && can) setCurtain(true);
    else document.documentElement.classList.remove("perde");
  }, []);
  // anything else on screen (the gate, a transition, another page): no curtains
  useEffect(() => {
    if (curtain && (off || world !== "jazz" || path !== "/")) {
      setCurtain(false);
      document.documentElement.classList.remove("perde");
    }
  }, [curtain, off, world, path]);
  const giveUp = useCallback(() => setOk(false), []);
  const curtainGone = useCallback(() => {
    setCurtain(false);
    document.documentElement.classList.remove("perde");
    try {
      sessionStorage.setItem(CURTAIN_KEY, "1");
    } catch {
      /* ignore */
    }
  }, []);
  if (!ok || off) return null;
  if (world === "boreal" && path === "/") return <Pond onGiveUp={giveUp} />;
  if (world === "jazz" && path === "/" && curtain) return <VelvetIntro onGone={curtainGone} />;
  return null;
}
