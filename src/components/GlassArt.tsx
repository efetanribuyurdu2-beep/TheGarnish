"use client";

import { useId } from "react";
import { usePrefs } from "@/lib/prefs";
import type { WorldId } from "@/core/types";
import { GlassSvg, type GlassProps } from "@/core/components/glassSvg";
import { DRINK, drinkThumb, drinkUrl } from "@/lib/stage/assets";

export { GarnishIcon } from "@/core/components/glassSvg";

/**
 * A drink. One of ours (`id`) is its own rendered picture, modelled with its glass, colour, ice and garnish (art/3b);
 * a glass that is not a drink of the site (the visitor's own, a glass alone) is drawn. Both take the same box, so a
 * list of both keeps its lines, and glasses keep their size next to each other.
 */
export function GlassArt({ world: forced, id, ...props }: GlassProps & { world?: WorldId; id?: string }) {
  const { world: current } = usePrefs();
  const uid = useId().replace(/:/g, "");
  const m = id ? DRINK[id] : undefined;
  if (!m) return <GlassSvg {...props} world={forced ?? current ?? "maison"} uid={uid} />;
  const w = props.size ?? 120;
  const h = (w * 160) / 120;
  // a wide or a tall one fits the box; the others keep one scale, so a shot stays smaller than a highball
  const k = Math.min(h / Math.max(m[1], 1.62), (w * 1.12) / m[0]);
  return (
    <span className="glass-pic" style={{ width: w, height: h }} aria-hidden>
      <img
        src={k > 72 ? drinkUrl(id!) : drinkThumb(id!)}
        srcSet={k > 72 ? undefined : `${drinkThumb(id!)} 1x, ${drinkUrl(id!)} 2x`}
        alt=""
        width={Math.round(m[0] * k)}
        height={Math.round(m[1] * k)}
        loading="lazy"
        decoding="async"
      />
    </span>
  );
}
