import { COCKTAILS } from "@/data/cocktails";
import type { Cocktail, WorldId } from "./types";

/** A classic: on every world's menu all year (a season's drinks are world "all" too, but only for their season). */
export const isClassic = (c: Cocktail) => c.world === "all" && !c.season;

/** A season's drinks. */
export const seasonDrinks = (season: string | undefined) => (season ? COCKTAILS.filter((c) => c.season === season) : []);

/** Classics + this world's signatures + the visitor's own creations (season drinks included: they are recipes like any other). */
export function visibleCocktails(world: WorldId | null, creations: Cocktail[] = []): Cocktail[] {
  return [...COCKTAILS.filter((c) => c.world === "all" || c.world === world), ...creations];
}

export function findCocktail(id: string, creations: Cocktail[] = []): Cocktail | undefined {
  return COCKTAILS.find((c) => c.id === id) ?? creations.find((c) => c.id === id);
}

export function childrenOf(id: string, list: Cocktail[]): Cocktail[] {
  return list.filter((c) => c.parent === id);
}
