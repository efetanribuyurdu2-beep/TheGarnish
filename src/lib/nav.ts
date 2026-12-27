/**
 * Navigation (roadmap 0.3): the phone's bottom bar and the back button.
 *
 * The back button goes back when the visitor came from a page of the site, and up to
 * the parent page when they did not (a shared link, a search result, a bookmark). To
 * know which, the shell keeps a trail of the pages seen in this tab (`step`), in
 * sessionStorage so a reload keeps it.
 */
import type { L } from "@/core/types";

export type TabId = "discover" | "recipes" | "atelier" | "bar" | "journal";

const l = (tr: string, en: string): L => ({ tr, en });

/** The five tabs of the phone's bottom bar, in order. */
export const TABS: { id: TabId; href: string; label: L }[] = [
  { id: "discover", href: "/", label: l("Keşfet", "Discover") },
  { id: "recipes", href: "/cocktails", label: l("Tarifler", "Recipes") },
  { id: "atelier", href: "/atelier", label: l("Atölye", "Atelier") },
  { id: "bar", href: "/bar", label: l("Barım", "My Bar") },
  { id: "journal", href: "/defter", label: l("Defter", "Journal") },
];

const under = (path: string, root: string) => path === root || path.startsWith(root + "/");

/** Which tab a page belongs to (every page belongs to one). */
export function tabOf(path: string): TabId {
  if (["/cocktails", "/r", "/book", "/lineage", "/season", "/takvim", "/shot", "/rehber"].some((r) => under(path, r))) return "recipes";
  if (under(path, "/atelier")) return "atelier";
  if (["/bar", "/party"].some((r) => under(path, r))) return "bar";
  if (["/defter", "/collection", "/ustalik"].some((r) => under(path, r))) return "journal";
  return "discover";
}

/** The page one level up: a drink's list, an ingredient's cellar, otherwise home. Null at home. */
export function parentOf(path: string): string | null {
  const p = path.replace(/\/+$/, "") || "/";
  if (p === "/") return null;
  if (p.startsWith("/cocktails/") || p.startsWith("/r/")) return "/cocktails";
  if (p.startsWith("/cellar/")) return "/cellar";
  return "/";
}

/** A tab's own page: on a phone the bottom bar is its way out, so it shows no back button. */
export const isTabRoot = (path: string) => TABS.some((t) => t.href === path);

const MAX = 60;

/**
 * The trail after arriving at `path`. `popped`: the browser's back or forward button
 * brought us here (a popstate to this path); one step back pops, anything else is a
 * new page on top.
 */
export function step(trail: string[], path: string, popped = false): string[] {
  if (!trail.length) return [path];
  if (trail[trail.length - 1] === path) return trail;
  if (popped && trail[trail.length - 2] === path) return trail.slice(0, -1);
  return [...trail, path].slice(-MAX);
}

/** Back goes back only when the page before this one in the tab was ours. */
export const canGoBack = (trail: string[]) => trail.length > 1;
