import { COCKTAILS } from "@/core/data/cocktails";
import { WORLDS } from "@/core/data/worlds";
import type { Cocktail, WorldId } from "@/core/types";

/** A classic: on every world's menu all year (a season's drinks are world "all" too, but only for their season). */
export const isClassic = (c: Cocktail) => c.world === "all" && !c.season;

/** A shot (roadmap 1.8): a classic too, listed in its own section of the menus. */
export const isShot = (c: Cocktail) => c.glass === "shot";

/** A season's drinks. */
export const seasonDrinks = (season: string | undefined) => (season ? COCKTAILS.filter((c) => c.season === season) : []);

/** One world's signatures (the site's own, not the visitor's creations). */
export const signaturesOf = (world: WorldId) => COCKTAILS.filter((c) => c.world === world);

/** The other worlds, in their usual order: the guest bars on this world's menu. */
export const otherWorlds = (world: WorldId | null) => WORLDS.filter((w) => w.id !== world);

/**
 * Every recipe, wherever the visitor is (roadmap 0.5: no world hides a drink).
 * In the order a list should read: this world's signatures, the classics and the
 * season's drinks, the other worlds' signatures world by world, then the
 * visitor's own creations.
 */
export function allCocktails(world: WorldId | null, creations: Cocktail[] = []): Cocktail[] {
  return [
    ...(world ? signaturesOf(world) : []),
    ...COCKTAILS.filter((c) => c.world === "all"),
    ...otherWorlds(world).flatMap((w) => signaturesOf(w.id)),
    ...creations,
  ];
}

export function findCocktail(id: string, creations: Cocktail[] = []): Cocktail | undefined {
  return COCKTAILS.find((c) => c.id === id) ?? creations.find((c) => c.id === id);
}

export function childrenOf(id: string, list: Cocktail[]): Cocktail[] {
  return list.filter((c) => c.parent === id);
}
