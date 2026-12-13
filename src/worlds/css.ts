import type { WorldId } from "@/lib/types";
import maison from "./maison/world.css" with { type: "text" };
import anatolia from "./anatolia/world.css" with { type: "text" };
import cosmos from "./cosmos/world.css" with { type: "text" };
import jazz from "./jazz/world.css" with { type: "text" };
import sakura from "./sakura/world.css" with { type: "text" };
import alchemist from "./alchemist/world.css" with { type: "text" };
import tiki from "./tiki/world.css" with { type: "text" };
import boreal from "./boreal/world.css" with { type: "text" };
import riviera from "./riviera/world.css" with { type: "text" };

/**
 * Each world's own rules (src/worlds/<id>/world.css) as text, for the theme files: a page
 * loads only its world's, after the site's stylesheet. Imported as text, never as a
 * stylesheet, or Next would put all nine on every page again. (TypeScript knows .css imports
 * only as stylesheet modules, hence the cast: with `type: "text"` each is the file's text.)
 */
export const WORLD_CSS = { maison, anatolia, cosmos, jazz, sakura, alchemist, tiki, boreal, riviera } as unknown as Record<WorldId, string>;
