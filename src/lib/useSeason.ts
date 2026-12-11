"use client";

import { useEffect, useState } from "react";
import { seasonById, type Season } from "./seasons";

/** The season on now: read from <html data-season>, which the boot script set from the date (or ?mevsim=). */
export function useSeason(): Season | undefined {
  const [season, setSeason] = useState<Season | undefined>(undefined);
  useEffect(() => setSeason(seasonById(document.documentElement.dataset.season)), []);
  return season;
}
