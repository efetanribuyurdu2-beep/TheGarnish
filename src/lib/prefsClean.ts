/**
 * The saved preferences (localStorage `garnish:prefs:v1`) are read back through here, field by
 * field: anything of the wrong shape falls back to the default or to what the server drew, and
 * a broken creation or party line is dropped, never the rest. Before this, only the journal,
 * the Mastery Path, the unit and the shopping list were checked, and a saved world of "" took
 * the whole site down to its error page. The journal, mastery, unit and shopping list keep
 * their own cleaners (palate.ts, mastery.ts, units.ts, bar.ts); prefs.tsx calls them after this.
 */
import { GARNISHES } from "@/core/data/cocktails";
import { ingredientById } from "@/core/data/ingredients";
import { WORLDS } from "@/core/data/worlds";
import type { Cocktail, Glass, Ice, L, Lang, Method, Mood, PaletteId, Part, Root, WorldId } from "@/core/types";
import { DEFAULT_PARTY, MAX_DRINKS, type PartyPlan } from "@/lib/party";

const PALETTES: PaletteId[] = ["noir", "midnight", "bordeaux"];
const GLASSES: Glass[] = ["coupe", "martini", "rocks", "highball", "flute", "nicknora", "mug", "tiki", "wine", "fincan", "istikan", "raki", "ochoko", "masu", "teacup", "orb", "beaker", "flask", "coconut", "pineapple", "ryumka", "kuksa", "iceglass", "kylix", "terracotta", "toddy", "shot", "julep", "hurricane", "snifter", "glencairn", "beer"];
const METHODS: Method[] = ["shake", "dryshake", "stir", "build", "blend", "swizzle", "layer"];
const ICES: Ice[] = ["none", "cube", "sphere", "crushed", "collins"];
const ROOTS: Root[] = ["oldfashioned", "martini", "daiquiri", "sidecar", "highball", "flip"];
const MOODS: Mood[] = ["celebrate", "romantic", "sunset", "fireside", "nightcap", "brunch", "party", "tropical"];

export const isWorld = (w: unknown): w is WorldId => WORLDS.some((x) => x.id === w);
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const one = <T>(list: readonly T[], x: unknown, fallback: T): T => (list.includes(x as T) ? (x as T) : fallback);
const bool = (x: unknown, fallback: boolean) => (typeof x === "boolean" ? x : fallback);
const text = (x: unknown, max: number) => (typeof x === "string" ? x.slice(0, max) : "");
const lText = (x: unknown, max = 600): L => (isObj(x) ? { tr: text(x.tr, max), en: text(x.en, max) } : { tr: "", en: "" });

/** Unique strings, in order. */
function ids(x: unknown, max = 2000): string[] {
  if (!Array.isArray(x)) return [];
  return [...new Set(x.filter((s): s is string => typeof s === "string" && s.length > 0 && s.length <= 80))].slice(0, max);
}

/** A record of strings (stamps, badges: key → ISO date). */
function dates(x: unknown): Record<string, string> {
  if (!isObj(x)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(x)) if (k.length <= 80 && typeof v === "string" && v.length <= 40) out[k] = v;
  return out;
}

function secrets(x: unknown): Record<string, { ing: string; date: string }> {
  if (!isObj(x)) return {};
  const out: Record<string, { ing: string; date: string }> = {};
  for (const [k, v] of Object.entries(x)) if (isObj(v) && typeof v.ing === "string" && typeof v.date === "string") out[k] = { ing: v.ing, date: v.date };
  return out;
}

function advent(x: unknown): Record<string, number[]> {
  if (!isObj(x)) return {};
  const out: Record<string, number[]> = {};
  for (const [k, v] of Object.entries(x)) {
    if (!/^\d{4}$/.test(k) || !Array.isArray(v)) continue;
    out[k] = [...new Set(v.filter((d): d is number => Number.isInteger(d) && d >= 1 && d <= 31))];
  }
  return out;
}

function party(x: unknown): PartyPlan {
  if (!isObj(x)) return DEFAULT_PARTY;
  const num = (v: unknown, lo: number, hi: number, d: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d);
  const drinks = Array.isArray(x.drinks)
    ? x.drinks
        .filter((d): d is { id: string; n?: unknown } => isObj(d) && typeof d.id === "string")
        .slice(0, MAX_DRINKS)
        .map((d) => (typeof d.n === "number" && Number.isFinite(d.n) && d.n >= 0 ? { id: d.id, n: Math.round(d.n) } : { id: d.id }))
    : [];
  return { guests: num(x.guests, 1, 500, DEFAULT_PARTY.guests), hours: num(x.hours, 1, 24, DEFAULT_PARTY.hours), drinks };
}

/** One of the visitor's own drinks, or undefined when nothing drinkable is left of it. */
export function cleanCreation(x: unknown): Cocktail | undefined {
  if (!isObj(x) || typeof x.id !== "string" || !x.id || !Array.isArray(x.parts)) return undefined;
  const parts: Part[] = [];
  for (const p of x.parts.slice(0, 16)) {
    if (!isObj(p) || typeof p.id !== "string" || !ingredientById(p.id)) continue;
    const ml = typeof p.ml === "number" && Number.isFinite(p.ml) ? Math.min(400, Math.max(0, p.ml)) : 0;
    parts.push(p.top === true ? { id: p.id, ml, top: true } : { id: p.id, ml });
  }
  if (!parts.length) return undefined;
  const name = lText(x.name, 60);
  return {
    ...(x as unknown as Cocktail),
    id: x.id.slice(0, 80),
    name: { tr: name.tr || name.en || "İsimsiz İmza", en: name.en || name.tr || "Untitled Signature" },
    world: isWorld(x.world) ? x.world : "maison",
    root: one(ROOTS, x.root, "daiquiri"),
    parent: typeof x.parent === "string" ? x.parent : undefined,
    origin: lText(x.origin, 120),
    glass: one(GLASSES, x.glass, "coupe"),
    ice: one(ICES, x.ice, "none"),
    method: one(METHODS, x.method, "shake"),
    garnish: typeof x.garnish === "string" && GARNISHES[x.garnish] ? x.garnish : "none",
    parts,
    story: lText(x.story),
    moods: Array.isArray(x.moods) ? x.moods.filter((m): m is Mood => MOODS.includes(m as Mood)) : [],
  };
}

/** The fields every preference has, as they may be trusted. */
export interface CleanBase {
  world: WorldId | null;
  palette: PaletteId;
  lang: Lang;
  favourites: string[];
  bar: string[];
  creations: Cocktail[];
  zero: boolean;
  stamps: Record<string, string>;
  traveller: string;
  jazzKey: boolean;
  sfx: boolean;
  party: PartyPlan;
  secrets: Record<string, { ing: string; date: string }>;
  badges: Record<string, string>;
  advent: Record<string, number[]>;
}

/**
 * `saved` is whatever JSON.parse gave; `first` what the page holds now (the server's world,
 * palette, language and 0%, the defaults for the rest). A palette or language that is not one
 * of ours keeps the page's own; a world that is not one of ours is no world yet (the gate opens),
 * as the boot script reads it (COOKIE_BOOT writes "-" for it).
 */
export function cleanPrefs(saved: unknown, first: CleanBase): CleanBase {
  const s = isObj(saved) ? saved : {};
  const seen = new Set<string>();
  const creations: Cocktail[] = [];
  for (const c of Array.isArray(s.creations) ? s.creations.slice(0, 500) : []) {
    const ok = cleanCreation(c);
    if (ok && !seen.has(ok.id)) {
      seen.add(ok.id);
      creations.push(ok);
    }
  }
  return {
    world: isWorld(s.world) ? s.world : null,
    palette: one(PALETTES, s.palette, first.palette),
    lang: one<Lang>(["tr", "en"], s.lang, first.lang),
    favourites: ids(s.favourites),
    bar: ids(s.bar),
    creations,
    zero: bool(s.zero, first.zero),
    stamps: dates(s.stamps),
    traveller: text(s.traveller, 40),
    jazzKey: bool(s.jazzKey, false),
    sfx: bool(s.sfx, first.sfx),
    party: party(s.party),
    secrets: secrets(s.secrets),
    badges: dates(s.badges),
    advent: advent(s.advent),
  };
}
