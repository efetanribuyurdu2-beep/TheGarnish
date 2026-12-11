"use client";

import { useEffect, useState } from "react";
import { usePrefs } from "./prefs";
import { seasonById, type Season } from "./seasons";

/**
 * The season on now. The first render uses the server's date (so the season's menu is in the
 * page's HTML and hydration matches), then <html data-season>, which the boot script set from
 * the visitor's own date (or ?mevsim=).
 */
export function useSeason(): Season | undefined {
  const { serverSeason } = usePrefs();
  const [season, setSeason] = useState<Season | undefined>(() => seasonById(serverSeason));
  useEffect(() => setSeason(seasonById(document.documentElement.dataset.season)), []);
  return season;
}
