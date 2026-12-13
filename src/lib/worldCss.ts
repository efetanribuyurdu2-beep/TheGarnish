import type { WorldId } from "@/core/types";
import maison from "@/core/worlds/maison/world.css" with { type: "text" };
import anatolia from "@/core/worlds/anatolia/world.css" with { type: "text" };
import cosmos from "@/core/worlds/cosmos/world.css" with { type: "text" };
import jazz from "@/core/worlds/jazz/world.css" with { type: "text" };
import sakura from "@/core/worlds/sakura/world.css" with { type: "text" };
import alchemist from "@/core/worlds/alchemist/world.css" with { type: "text" };
import tiki from "@/core/worlds/tiki/world.css" with { type: "text" };
import boreal from "@/core/worlds/boreal/world.css" with { type: "text" };
import riviera from "@/core/worlds/riviera/world.css" with { type: "text" };

/**
 * Each world's own rules (src/core/worlds/<id>/world.css) as text, for the theme files: a page
 * loads only its world's, after the site's stylesheet. Imported as text, never as a
 * stylesheet, or Next would put all nine on every page again. (TypeScript knows .css imports
 * only as stylesheet modules, hence the cast: with `type: "text"` each is the file's text.)
 */
export const WORLD_CSS = { maison, anatolia, cosmos, jazz, sakura, alchemist, tiki, boreal, riviera } as unknown as Record<WorldId, string>;
