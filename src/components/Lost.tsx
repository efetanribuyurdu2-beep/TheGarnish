"use client";

import Link from "next/link";
import { GLASS_LABEL, WORLD_VESSELS, fitWord } from "@/lib/ui";
import { usePrefs } from "@/lib/prefs";
import { mixOf } from "@/lib/stage/bench";
import { emptyScene } from "@/lib/stage/scenes";
import { useBench } from "@/lib/stage/useBench";
import { useScene } from "@/lib/stage/useScene";
import type { Glass, L, WorldId } from "@/core/types";

const TITLE: L = { tr: "Bu kadeh boş", en: "This glass is empty" };
/** the host, to someone who came through the wrong door */
const SAYS: Record<WorldId, L> = {
  maison: { tr: "Bu sayfa bu gece servis edilmiyor. Geri kalan her şey menüde.", en: "This page isn't being served tonight. Everything else is on the menu." },
  anatolia: { tr: "Aradığın sofra burada kurulmamış. Buyur, öbür kapıdan girelim.", en: "The table you were looking for was never laid here. Come, let's take the other door." },
  cosmos: { tr: "Bu koordinatta yıldız yok. Rotayı bara çeviriyoruz.", en: "No star at these coordinates. Turning the ship back to the bar." },
  jazz: { tr: "Bu kapının ardı duvar çıktı. Asıl giriş öbür tarafta.", en: "There's a brick wall behind this door. The real way in is round the side." },
  sakura: { tr: "Bu patika bahçenin dışında bitiyor. Dön, yerin hazır.", en: "This path ends outside the garden. Turn back, your seat is ready." },
  alchemist: { tr: "Bu formül hiçbir defterde yazmıyor. Başka bir imbik deneyelim.", en: "This formula is in none of the books. Let us try another flask." },
  tiki: { tr: "Bu ada haritada yok. Kanoyu lagüne çeviriyoruz.", en: "This island isn't on the map. Turning the canoe back to the lagoon." },
  boreal: { tr: "İz karda kaybolmuş. Işığı görüyorsan bar orada.", en: "The trail is lost in the snow. Where you see the light, there is the bar." },
  riviera: { tr: "Bu merdiven denize iniyor. Terasa geri dönelim.", en: "These steps lead into the sea. Let's go back up to the terrace." },
};

/** A page, drink or bottle that is not there: one of the world's own glasses stands empty on its bar, and the way back. */
export function Lost({ say }: { say?: string }) {
  const { pick, t, world } = usePrefs();
  const w = world ?? "maison";
  const glass = (WORLD_VESSELS[w][0] in GLASS_LABEL ? WORLD_VESSELS[w][0] : "coupe") as Glass;
  useBench(mixOf({ glass, ice: "none", garnish: "none", parts: [], method: "build", ml: 0 }));
  useScene(() => emptyScene(glass), `lost-${glass}`);
  return (
    <article className="drinkpage lost">
      <div className="detail-head">
        <h1 style={fitWord(pick(TITLE))}>{pick(TITLE)}</h1>
        <p className="story">{say ?? pick(SAYS[w])}</p>
        <div className="detail-actions">
          <Link href="/cocktails" className="btn">{t("openMenu")}</Link>
          <Link href="/" className="btn ghost">{t("errorHome")}</Link>
        </div>
      </div>
    </article>
  );
}
