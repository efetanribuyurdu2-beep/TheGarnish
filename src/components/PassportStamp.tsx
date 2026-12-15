"use client";

import { useId } from "react";
import { worldById } from "@/core/data/worlds";
import type { StampKind } from "@/lib/prefs";
import type { Lang, WorldId } from "@/core/types";
import { InkStamp, Motif } from "@/components/inkStamp";

export { INK } from "@/components/inkStamp";

/**
 * A rubber stamp for the cocktail passport: each world has its own ink, outline
 * and motif; the ink is broken up with noise so it reads as pressed by hand.
 */
const KIND: Record<StampKind, { tr: string; en: string }> = {
  arrival: { tr: "VARIŞ", en: "ARRIVAL" },
  tasting: { tr: "TADIM", en: "TASTING" },
  master: { tr: "USTA", en: "MASTER" },
};

export function PassportStamp({ world, kind, date, lang, size = 120 }: { world: WorldId; kind: StampKind; date?: string; lang: Lang; size?: number }) {
  const uid = useId().replace(/:/g, "");
  const d = date ? new Date(date) : null;
  const when = d ? `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}` : "";
  const n = worldById(world).name;
  // a name the same in both languages is not Turkish: MAISON, never MAİSON
  const name = n.tr === n.en ? n[lang].toUpperCase() : n[lang].toLocaleUpperCase(lang === "tr" ? "tr" : "en");
  return <InkStamp world={world} top={name} bottom={KIND[kind][lang]} when={when} seed={world + kind} size={size} uid={uid} motif={<Motif world={world} />} />;
}

