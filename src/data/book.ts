/**
 * The Cocktail Book (/book): the classics everyone knows, in one volume.
 * Pages that already exist on the site point at their cocktail (recipe, glass and
 * story come from cocktails.ts); the rest are famous drinks written here.
 * Photos live in bookPhotos.ts (Unsplash, credited); a page without one shows
 * its glass drawn large.
 */
import type { Glass, L } from "@/core/types";

const l = (tr: string, en: string): L => ({ tr, en });

/** Site cocktails that belong in the book, in reading order. */
export const BOOK_FROM_SITE: string[] = [
  // the core canon
  "martini", "negroni", "old-fashioned", "manhattan", "daiquiri", "margarita", "whiskey-sour", "sidecar",
  "mojito", "gimlet", "french-75", "tom-collins", "americano", "boulevardier", "moscow-mule", "paloma",
  "aperol-spritz", "espresso-martini",
  // golden-age and prohibition
  "sazerac", "bees-knees", "aviation", "mary-pickford", "southside", "hanky-panky", "white-lady", "bijou",
  "last-word", "corpse-reviver", "death-afternoon", "vesper",
  // tiki
  "mai-tai", "pina-colada", "zombie", "jungle-bird", "painkiller",
  // wine, spritz and highball
  "kir-royal", "hugo", "japanese-highball",
  // alcohol-free classics
  "shirley-temple", "pussyfoot", "lime-rickey",
  // written for the book first, site recipes since content wave 1.7
  "cosmopolitan", "caipirinha", "bloody-mary", "pisco-sour", "mint-julep", "white-russian", "bellini", "clover-club",
  "penicillin", "paper-plane", "dark-n-stormy", "brandy-alexander",
];

export interface BookExtra {
  id: string;
  name: L;
  year: string;
  origin: L;
  story: L;
  glass: Glass;
  color: string; // the drink's colour for the glass drawing
  opaque?: boolean;
  ice: "none" | "cube" | "crushed" | "collins" | "sphere";
  garnish: string; // GARNISHES key or "none"
  recipe: L[];
  method: L;
  family: L;
}

/**
 * Famous drinks written only for the book. Empty since content wave 1.7: the twelve that lived
 * here (Cosmopolitan, Caipirinha, Bloody Mary…) are site recipes now and read from cocktails.
 */
export const BOOK_EXTRAS: BookExtra[] = [];
