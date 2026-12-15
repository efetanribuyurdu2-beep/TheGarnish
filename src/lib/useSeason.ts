"use client";

import { useEffect, useState } from "react";
import { usePrefs } from "@/lib/prefs";
import { seasonById, seasonHere, type Season } from "@/lib/seasons";

/**
 * The season on now. The first render uses the server's date (so the season's menu is in the
 * page's HTML and hydration matches), then the visitor's own date (or ?mevsim=), decided as the
 * boot script decides it. <html data-season> is put back too: if React ever draws the root again
 * (it does after a hydration error), the attribute the boot script set is gone, and with it the
 * garland, the snow and every season style (Dec 2026: gone between 00:00 and 03:00 in Turkey).
 */
export function useSeason(): Season | undefined {
  const { serverSeason } = usePrefs();
  const [season, setSeason] = useState<Season | undefined>(() => seasonById(serverSeason));
  useEffect(() => {
    let preview: string | null = null;
    try {
      preview = sessionStorage.getItem("garnish:season");
    } catch {}
    const s = seasonHere(new Date(), preview);
    const h = document.documentElement;
    if (s) h.dataset.season = s.id;
    else delete h.dataset.season;
    setSeason(s);
  }, []);
  return season;
}
