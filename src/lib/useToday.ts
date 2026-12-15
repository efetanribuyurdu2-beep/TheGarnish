"use client";

import { usePrefs } from "@/lib/prefs";
import { useHydrated } from "@/lib/useHydrated";

/**
 * Today, for anything drawn from the date (the season's countdown, the week's secret, the
 * drink of the day). While the page is drawn on the server and hydrated it is the server's
 * moment, then the visitor's own. Read straight from the clock, the server (UTC) and a visitor
 * in Turkey disagree every night from 00:00 to 03:00 (and on Monday nights about the week):
 * React then threw error #418 and drew the whole page again, which dropped the season.
 * The server hands over its clock's fields, not the moment: the date functions read local
 * fields, and the same moment is Sunday in UTC and Monday in Istanbul.
 */
export function useToday(): Date {
  const { serverNow } = usePrefs();
  const [y, mo, d, h, mi] = serverNow;
  return useHydrated() ? new Date() : new Date(y, mo, d, h, mi);
}
