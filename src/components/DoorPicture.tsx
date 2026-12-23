import { DRINK, drinkUrl, PLATE, roomThumb } from "@/lib/stage/assets";
import { TRIO } from "@/lib/stage/scenes";
import type { WorldId } from "@/core/types";

/** A world seen from outside: its room with its own drink on the bar (the gate, /worlds). Its box is 3 wide, 4 high. */
export function DoorPicture({ id }: { id: WorldId }) {
  const [u, v, w] = PLATE[`${id}-p`]["0"];
  const drink = TRIO[id][0];
  const m = DRINK[drink];
  const k = w * 0.92 * Math.min(1, 1.9 / m[1]);
  return (
    <span className="door-pic" aria-hidden>
      <span className="door-in" style={{ top: `${(0.7 - (v * 1640) / 760 / (4 / 3)) * 100}%` }}>
        <img src={roomThumb(id)} alt="" loading="lazy" decoding="async" />
        <img className="door-drink" src={drinkUrl(drink)} alt="" loading="lazy" decoding="async" style={{ width: `${m[0] * k * 100}%`, left: `${(u - m[0] * m[2] * k) * 100}%`, bottom: `${(1 - v) * 100}%`, translate: `0 ${(1 - m[3]) * 100}%` }} />
      </span>
    </span>
  );
}
