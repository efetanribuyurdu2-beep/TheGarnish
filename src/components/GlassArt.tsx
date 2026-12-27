"use client";

import { useEffect, useId, useState } from "react";
import { usePrefs } from "@/lib/prefs";
import type { WorldId } from "@/core/types";
import { GlassSvg, type GlassProps } from "@/core/components/glassSvg";
import { DRINK, drinkThumb, drinkUrl } from "@/lib/stage/assets";
import { snap, type Snap } from "@/lib/stage/snap";

export { GarnishIcon } from "@/core/components/glassSvg";

type Props = GlassProps & { world?: WorldId; id?: string };
/** a shot fills more of its box, or it would be lost in it */
const floor = (glass: string) => (glass === "shot" ? 0.86 : 1.62);

/**
 * A drink. One of ours (`id`) is its own rendered picture, modelled with its glass, colour, ice and garnish (art/3b);
 * a glass that is not a drink of the site (the visitor's own, a shot being planned) is filled by the live glass.
 */
export function GlassArt({ world, id, ...props }: Props) {
  const m = id ? DRINK[id] : undefined;
  if (!m) return <OwnGlass world={world} {...props} />;
  const w = props.size ?? 120;
  const h = (w * 160) / 120;
  // a wide or a tall one fits the box; the others keep one scale, so a coupe stays smaller than a highball
  const k = Math.min(h / Math.max(m[1], floor(props.glass)), (w * 1.12) / m[0]);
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

/** the visitor's own drink: the same glasses, filled in their browser; drawn where WebGL is missing */
function OwnGlass({ world: forced, ...props }: Omit<Props, "id">) {
  const { world: current } = usePrefs();
  const uid = useId().replace(/:/g, "");
  const [pic, setPic] = useState<Snap | null | undefined>(undefined);
  const bands = props.layers?.length ? props.layers.map((l) => [l.color, l.ml] as [string, number]) : null;
  const empty = props.color === "transparent";
  const mix = {
    glass: props.glass,
    ice: props.ice ?? ("none" as const),
    garnish: props.garnish ?? "none",
    color: empty ? "#f4f0e6" : props.color,
    opaque: !!props.opaque,
    fizz: false,
    foam: false,
    vol: empty ? 0 : (bands?.reduce((s, b) => s + b[1], 0) ?? VOL[props.glass] ?? 110),
    bands,
  };
  const key = JSON.stringify(mix);
  useEffect(() => {
    let on = true;
    void snap(mix).then((p) => on && setPic(p));
    return () => {
      on = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  if (pic === null) return <GlassSvg {...props} world={forced ?? current ?? "maison"} uid={uid} />;
  const w = props.size ?? 120;
  const h = (w * 160) / 120;
  const k = pic ? Math.min(h / Math.max(pic.h, floor(props.glass)), (w * 1.5) / pic.w) : 0;
  return (
    <span className="glass-pic own" style={{ width: w, height: h }} aria-hidden>
      {pic && <img src={pic.url} alt="" width={Math.round(pic.w * k)} height={Math.round(pic.h * k)} />}
    </span>
  );
}
/** how much a glass is shown holding when nobody said */
const VOL: Partial<Record<string, number>> = { shot: 45, ryumka: 50, ochoko: 55, fincan: 60, raki: 110, iceglass: 90, flute: 130, nicknora: 110, martini: 120, wine: 190, orb: 260, highball: 230, rocks: 140, hurricane: 260, snifter: 95, glencairn: 90, beer: 300 };
