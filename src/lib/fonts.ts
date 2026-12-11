import type { WorldId } from "./types";

/**
 * Google Fonts, per world. The single stylesheet with all 22 families was 755 KB
 * (182 KB compressed: the three Japanese families alone bring hundreds of unicode-range
 * blocks) and held the first paint of every page. A page now loads the brand and body faces
 * and its world's families; the pages that show every world (the gate, /worlds, the passport)
 * load them all. Every display font carries latin-ext (ğ ş ı İ).
 */
const FAMILIES: Record<string, string> = {
  "Cormorant Garamond": "ital,wght@0,400;0,500;0,600;1,400",
  Jost: "wght@300;400;500",
  "Bodoni Moda": "ital,wght@0,400;0,500;0,600;1,400",
  "Aref Ruqaa": "wght@400;700",
  Syncopate: "wght@400;700",
  "Exo 2": "wght@300;400;600",
  Limelight: "",
  "Poiret One": "",
  Forum: "",
  "Josefin Sans": "wght@300;400;600",
  "Zen Antique": "",
  "Shippori Mincho": "wght@400;600",
  "Zen Kaku Gothic New": "wght@300;400;500",
  "Grenze Gotisch": "wght@400;500;600",
  Kavoon: "",
  Karla: "wght@300;400;600",
  "Ruslan Display": "",
  Aboreto: "",
  Lora: "ital,wght@0,400;0,500;1,400",
  "Noto Sans Runic": "",
  "Noto Sans Old Turkic": "",
  "GFS Didot": "",
};

/** the brand wordmark (Cormorant Garamond, also Alchemist's body) and the default body face: on every page */
export const BASE = ["Cormorant Garamond", "Jost"];

/**
 * The families each world names in globals.css (its `[data-world]` tokens, `--font-prose`,
 * `.echo` script echoes, `.wmenu-`/`.cbook-` skins, Sakura's tategaki) and in its drawings
 * (the Jazz VU meter, the Riviera sundial, Kintsugi). A new face in a world goes here too;
 * tests/fonts.test.mjs checks the names against globals.css.
 */
export const WORLD_FONTS: Record<WorldId, string[]> = {
  maison: ["Bodoni Moda"],
  anatolia: ["Aref Ruqaa", "Noto Sans Old Turkic"],
  cosmos: ["Syncopate", "Exo 2"],
  jazz: ["Limelight", "Poiret One", "Josefin Sans"],
  sakura: ["Zen Antique", "Zen Kaku Gothic New", "Shippori Mincho"],
  alchemist: ["Grenze Gotisch"],
  tiki: ["Kavoon", "Karla"],
  boreal: ["Ruslan Display", "Forum", "Noto Sans Runic"],
  riviera: ["Aboreto", "Lora", "GFS Didot"],
};

export const FAMILY_NAMES = Object.keys(FAMILIES);

/** The stylesheet address for these worlds' families, or for every family when none are given. */
export function fontsHref(worlds?: WorldId[]): string {
  const names = worlds ? [...new Set([...BASE, ...worlds.flatMap((w) => WORLD_FONTS[w])])] : FAMILY_NAMES;
  const q = names.map((n) => `family=${n.replace(/ /g, "+")}${FAMILIES[n] ? `:${FAMILIES[n]}` : ""}`).join("&");
  return `https://fonts.googleapis.com/css2?${q}&display=swap`;
}

/** each world's display face, for its name on the cards that show every world (`.wc-<id> .wc-name` in globals.css) */
export const DISPLAY: Record<WorldId, string> = {
  maison: "Bodoni Moda",
  anatolia: "Aref Ruqaa",
  cosmos: "Syncopate",
  jazz: "Limelight",
  sakura: "Zen Antique",
  alchemist: "Grenze Gotisch",
  tiki: "Kavoon",
  boreal: "Ruslan Display",
  riviera: "Aboreto",
};

/**
 * The nine display faces cut down to the letters of `text` (Google's `text=`): the gate,
 * /worlds and the passport write each world's name in its own face, and nothing else.
 * A few kilobytes instead of every family (Sakura's Zen Antique alone is hundreds).
 */
export function namesHref(text: string): string {
  const letters = [...new Set([...text, ...text.toUpperCase()])].filter((ch) => ch.trim()).sort().join("");
  const q = Object.values(DISPLAY)
    .map((n) => `family=${n.replace(/ /g, "+")}${FAMILIES[n] ? `:${FAMILIES[n]}` : ""}`)
    .join("&");
  return `https://fonts.googleapis.com/css2?${q}&text=${encodeURIComponent(letters)}&display=swap`;
}

