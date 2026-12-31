import type { Ingredient } from "@/core/types";
import { usePrefs } from "@/lib/prefs";
import { BOTTLE, bottleUrl } from "@/lib/stage/assets";

/**
 * A bottle of the cellar: its own rendered picture (art/3b), modelled with its glass, colour, cap and label. `size` is
 * the box's width; every bottle keeps one scale, so a bitters bottle stays small beside a wine.
 */
export function Bottle({ ing, size = 60 }: { ing: Ingredient; size?: number }) {
  const { lang } = usePrefs();
  const m = BOTTLE[ing.id];
  if (!m) return null;
  const h = size * 2;
  const k = Math.min(h / Math.max(m[1], 2.75), (size * 1.3) / m[0]);
  return (
    <span className="bottle-pic" style={{ width: size, height: h }} aria-hidden>
      <img src={bottleUrl(ing.id, lang)} alt="" width={Math.round(m[0] * k)} height={Math.round(m[1] * k)} loading="lazy" decoding="async" />
    </span>
  );
}
