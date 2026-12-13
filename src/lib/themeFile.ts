import type { WorldId } from "./types";
import { themeCSS } from "./themeKit";
import { WORLD_CSS } from "@/worlds/css";

const ALL = Object.keys(WORLD_CSS) as WorldId[];

/**
 * A theme file (/theme/<id>.css, /theme/all.css): for each world, its motifs as CSS
 * variables (themeKit.ts) and then its own rules (src/worlds/<id>/world.css). It is linked
 * after the site's stylesheet, so a world's rules keep winning where they did when they
 * lived at the end of globals.css. Only the theme route imports this (the CSS text cannot be
 * imported by a server component); the files' version is themeVersion() in themeKit.ts.
 */
export function themeFile(worlds: WorldId[] = ALL): string {
  return worlds.map((id) => `${themeCSS([id])}\n${WORLD_CSS[id]}`).join("\n");
}
