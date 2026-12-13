"use client";

import { useId } from "react";
import { usePrefs } from "@/lib/prefs";
import type { WorldId } from "@/core/types";
import { GlassSvg, type GlassProps } from "@/core/components/glassSvg";

export { GarnishIcon } from "@/core/components/glassSvg";

export function GlassArt({ world: forced, ...props }: GlassProps & { world?: WorldId }) {
  const { world: current } = usePrefs();
  const uid = useId().replace(/:/g, "");
  return <GlassSvg {...props} world={forced ?? current ?? "maison"} uid={uid} />;
}
