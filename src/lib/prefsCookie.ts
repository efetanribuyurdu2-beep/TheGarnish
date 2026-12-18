import type { Lang, PaletteId, WorldId } from "@/core/types";
import { isUnit, type Unit } from "@/lib/units";

/**
 * What the server needs to draw a page in the visitor's world: the world, Maison's palette,
 * the language and the alcohol-free switch. The rest of the preferences (favourites, My Bar,
 * creations, stamps…) stay in localStorage and fill in after the page has loaded.
 *
 * The cookie is one short value, `world.palette.lang.zero[.unit]`, e.g. `riviera.noir.en.0`, or
 * `riviera.noir.en.0.oz` for a visitor who reads recipes in ounces (ml, the default, is left out);
 * `-` stands for "no world chosen yet" (the gate). PrefsProvider writes it on every change,
 * the boot script writes it for visitors who only have localStorage (and reloads once).
 */
export const COOKIE = "garnish";
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export interface Shown {
  world: WorldId | null;
  palette: PaletteId;
  lang: Lang;
  zero: boolean;
  unit?: Unit; // how recipes are measured: ml (left out), oz or cl (Barım 2.0)
}

export const WORLD_IDS: WorldId[] = ["maison", "anatolia", "cosmos", "jazz", "sakura", "alchemist", "tiki", "boreal", "riviera"];
const PALETTE_IDS: PaletteId[] = ["noir", "midnight", "bordeaux"];

export function encodeShown(s: Shown): string {
  return `${s.world ?? "-"}.${s.palette}.${s.lang}.${s.zero ? 1 : 0}${s.unit && s.unit !== "ml" ? `.${s.unit}` : ""}`;
}

/** The cookie's value read back; anything malformed counts as no cookie. */
export function decodeShown(v: string | undefined | null): Shown | null {
  const m = v?.match(/^([a-z-]+)\.([a-z]+)\.(tr|en)\.([01])(?:\.(oz|cl))?$/);
  if (!m) return null;
  const world = m[1] === "-" ? null : (WORLD_IDS as string[]).includes(m[1]) ? (m[1] as WorldId) : undefined;
  const palette = (PALETTE_IDS as string[]).includes(m[2]) ? (m[2] as PaletteId) : undefined;
  if (world === undefined || !palette) return null;
  return { world, palette, lang: m[3] as Lang, zero: m[4] === "1", ...(isUnit(m[5]) ? { unit: m[5] } : {}) };
}

/**
 * The language for a visitor without a cookie: Turkish when the browser asks for it first,
 * English otherwise (search engines and the world market).
 */
export function langFrom(acceptLanguage: string | null | undefined): Lang {
  const first = acceptLanguage?.split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("tr") ? "tr" : "en";
}

/** The server's view of the visitor: their cookie, or a first visit in the language they ask for. */
export function shownFor(cookie: string | undefined, acceptLanguage: string | null | undefined): Shown {
  return decodeShown(cookie) ?? { world: null, palette: "noir", lang: langFrom(acceptLanguage), zero: false };
}

export const cookieLine = (s: Shown) => `${COOKIE}=${encodeShown(s)}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax`;

/**
 * Boot script (runs before paint, `p` = the saved preferences, `h` = <html>): writes the cookie
 * from localStorage when it is missing or behind, and when the page was drawn for other
 * preferences than the saved ones (a visitor from before the cookie), reloads once so the
 * server draws it in their world and language. Never loops: only if the
 * cookie could be written, and once for each value. The reload keeps how the visitor came
 * (NAV_KEY), so the back button's trail treats it as the visit it replaced, not as a reload.
 */
export const NAV_KEY = "garnish:nav";
export const COOKIE_BOOT = `var w=${JSON.stringify(WORLD_IDS)}.indexOf(p.world)>=0?p.world:"";if(w||p.lang){var v=(w||"-")+"."+(p.palette||"noir")+"."+(p.lang||"tr")+"."+(p.zero?1:0)+(p.unit==="oz"||p.unit==="cl"?"."+p.unit:""),m=document.cookie.match(/(?:^|; )${COOKIE}=([^;]*)/),c=m?m[1]:"";if(c!==v){document.cookie="${COOKIE}="+v+"; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax";var s=h.dataset.shown||"";if(s!==v&&document.cookie.indexOf("${COOKIE}="+v)>=0&&sessionStorage.getItem("garnish:synced")!==v){var e=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];sessionStorage.setItem("garnish:synced",v);sessionStorage.setItem("${NAV_KEY}",e?e.type:"navigate");location.reload();}}}`;
