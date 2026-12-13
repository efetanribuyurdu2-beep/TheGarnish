import { themeCSS } from "@/core/themeKit";

/**
 * A short hash of every theme file: the worlds' motifs (themeKit.ts) and each world's own rules (hashed by
 * next.config.ts into GARNISH_WORLD_CSS at build time: a server component cannot import the
 * CSS text itself). The files' addresses carry it, so browsers keep them until it changes.
 */
export function themeVersion(): string {
  let h = 2166136261;
  for (const ch of themeCSS() + (process.env.GARNISH_WORLD_CSS ?? "")) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0).toString(36);
}
