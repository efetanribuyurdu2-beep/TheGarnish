import type { WorldId } from "@/core/types";
import { themeCSS } from "@/core/themeKit";
import { WORLD_CSS } from "@/lib/worldCss";

const ALL = Object.keys(WORLD_CSS) as WorldId[];

/**
 * A theme file (/theme/<id>.css, /theme/all.css): for each world, its motifs as CSS
 * variables (themeKit.ts) and then its own rules (src/core/worlds/<id>/world.css). It is linked
 * after the site's stylesheet, so a world's rules keep winning where they did when they
 * lived at the end of globals.css. Only the theme route imports this (the CSS text cannot be
 * imported by a server component); the files' version is themeVersion() in themeVersion.ts.
 */
export function themeFile(worlds: WorldId[] = ALL): string {
  return worlds.map((id) => `${themeCSS([id])}\n${WORLD_CSS[id]}`).join("\n");
}
