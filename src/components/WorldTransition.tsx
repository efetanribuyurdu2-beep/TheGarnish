"use client";

import { useEffect, useState } from "react";
import { worldById } from "@/core/data/worlds";
import { atmosOK } from "@/lib/atmos/gl";
import { VelvetTransition } from "@/components/atmos/Velvet";
import { usePrefs } from "@/lib/prefs";
import { roomOf, roomThumb, roomUrl } from "@/lib/stage/assets";
import type { WorldId } from "@/core/types";

/**
 * The way from one world into the next: the lights go down, the next room opens the way its own door would (Maison's
 * lift doors, Anatolia's arch, Cosmos's jump, Sakura's sliding screen, the lamp being lit at the Alchemist's, Tiki's sun
 * coming up over the bar, Boreal's blizzard clearing, Riviera's sun moving across the wall; Jazz has its velvet), we step
 * forward into it, and the page settles over the same room. Nothing is animated but transform, opacity and clip-path.
 */
const r = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** what flies through the door with us, where something does */
function Air({ to }: { to: WorldId }) {
  if (to === "boreal")
    return (
      <div className="wt-snow">
        {Array.from({ length: 70 }, (_, i) => (
          <i key={i} style={{ top: `${r(i, 1) * 100}%`, width: 2 + r(i, 2) * 18, height: 1.5 + r(i, 3) * 2.5, animationDelay: `${r(i, 4) * 0.9}s`, animationDuration: `${0.5 + r(i, 5) * 0.7}s`, opacity: 0.35 + r(i, 6) * 0.5 }} />
        ))}
      </div>
    );
  if (to === "sakura")
    return (
      <div className="wt-petals">
        {Array.from({ length: 26 }, (_, i) => (
          <i key={i} style={{ left: `${-10 + r(i, 1) * 60}%`, top: `${30 + r(i, 2) * 70}%`, width: 9 + r(i, 3) * 11, height: 7 + r(i, 3) * 8, animationDelay: `${r(i, 4) * 0.8}s`, animationDuration: `${1 + r(i, 5) * 0.8}s`, background: `linear-gradient(${120 + r(i, 6) * 90}deg, #fff1ee, #f3b9bf)` }} />
        ))}
      </div>
    );
  if (to === "cosmos")
    return (
      <div className="wt-warp">
        {Array.from({ length: 90 }, (_, i) => (
          <i key={i} style={{ transform: `rotate(${(r(i, 1) * 360).toFixed(1)}deg)`, animationDelay: `${r(i, 2) * 0.6}s` }}>
            <b style={{ width: 40 + r(i, 3) * 160, background: "linear-gradient(90deg, transparent, #eaf0ff)" }} />
          </i>
        ))}
      </div>
    );
  return null;
}

export function WorldTransition() {
  const { transit, pick } = usePrefs();
  // Jazz's curtains are cloth where WebGL can draw them (src/lib/atmos/velvet.ts); elsewhere its room opens like the others
  const [cloth, setCloth] = useState(false);
  useEffect(() => setCloth(atmosOK()), []);
  if (!transit) return null;
  const { to, phase } = transit;
  const look = roomOf(to, transit.palette);
  const w = worldById(to);
  return (
    <div className={`wt wt-${to} wc-${to} ${phase}`} aria-live="polite" role="status">
      {to === "jazz" && cloth ? (
        <VelvetTransition phase={phase} />
      ) : (
        <>
          <div className="wt-dark" />
          <div className="wt-door">
            <picture className="wt-room" style={{ backgroundImage: `url(${roomThumb(look)})` }}>
              <source media="(min-width: 860px)" srcSet={roomUrl(look, "d")} />
              <img src={roomUrl(look, "p")} alt="" />
            </picture>
          </div>
          <Air to={to} />
        </>
      )}
      <div className="wt-title">
        <span className="wc-name" lang="en">{pick(w.name)}</span>
        <small>{pick(w.tagline)}</small>
      </div>
    </div>
  );
}
