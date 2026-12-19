/**
 * Rehberli Yapım (Guided Making, roadmap 1.3): a recipe turned into one step per screen.
 * Pure: no React, no browser, so the steps, the scaling and the jigger are tested in Node
 * (tests/guide.test.mjs). The screens are drawn by src/components/GuidedMaking.tsx.
 *
 * A drink is made in rounds: a shaker holds two drinks, a mixing glass or a blender four.
 * Built, swizzled and neat drinks are made in their own glass, one glass at a time; hot drinks
 * for more than one go into a pan.
 */
import { planLayers } from "@/core/layers";
import type { Cocktail, Glass, Ice, L, Method, Part, WorldId } from "@/core/types";
import { cupLabel, inUnit, type Unit } from "@/lib/units";

const l = (tr: string, en: string): L => ({ tr, en });

/** Where the pours go. */
export type Vessel = "shaker" | "mixing" | "glass" | "blender" | "pan";

/** How to measure one pour with a double jigger (a 30 ml cup and a 60 ml cup). */
export interface JiggerFill {
  cup: 30 | 60;
  fill: number; // 0..1 of the cup's volume
  times: number; // how many times this cup is filled so
}
export type Measure =
  | { kind: "jigger"; ml: number; fills: JiggerFill[] }
  | { kind: "jug"; ml: number } // more than three big cups: a measuring jug
  | { kind: "dash"; n: number }
  | { kind: "handful" }
  | { kind: "top"; ml: number }; // "top up with", ml only as a guide

export type Step =
  | { kind: "prep"; tools: L[]; glass: Glass; ice: Ice; glassPrep: "chill" | "warm" | "ice" | "none"; rounds: number; perRound: number }
  | { kind: "ice"; into: Vessel; ice: Ice }
  | { kind: "pour"; id: string; into: Vessel; measure: Measure; perGlass: boolean; layer?: number } // layer: the layer's place, 1 = the bottom
  | { kind: "work"; method: Method | "heat"; dry?: boolean; seconds: number; what: L; how: L }
  | { kind: "strain"; double: boolean; over: Ice; into: number; blend?: boolean }
  | { kind: "repeat"; rounds: number; last?: { servings: number; pours: { id: string; measure: Measure }[] } }
  | { kind: "garnish"; garnish: string; note?: L }
  | { kind: "serve"; hot: boolean };

/** How many drinks one round can hold. */
export const CAPACITY: Record<"shaker" | "mixing" | "blender", number> = { shaker: 2, mixing: 4, blender: 4 };
export const MAX_SERVINGS = 12;

/** The seconds each method takes on the timer. */
export const SECONDS = { shake: 12, dryshake: 10, stir: 30, blend: 15, swizzle: 20, heat: 180 } as const;

const isHotDrink = (c: { glass: string; hot?: boolean }) => !!c.hot || c.glass === "toddy";

// ───────────────────────────────────────────── the jigger

/** The everyday fractions a jigger's inner lines and a bartender's eye know. */
const FRACTIONS = [1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4, 1];

/**
 * Measures `ml` with a 30/60 ml double jigger: whole big cups first, then the rest in the cup it
 * fits best (the small one up to 30 ml). Over three big cups a measuring jug is easier.
 */
export function measure(ml: number): Measure {
  const v = Math.round(ml * 10) / 10;
  if (v > 180) return { kind: "jug", ml: v };
  const fills: JiggerFill[] = [];
  const big = Math.floor(v / 60 + 1e-9);
  let rest = Math.round((v - big * 60) * 10) / 10;
  if (big) fills.push({ cup: 60, fill: 1, times: big });
  if (rest > 0) {
    if (rest === 30) fills.push({ cup: 30, fill: 1, times: 1 });
    else if (rest < 30) fills.push({ cup: 30, fill: rest / 30, times: 1 });
    else fills.push({ cup: 60, fill: rest / 60, times: 1 });
    rest = 0;
  }
  return { kind: "jigger", ml: v, fills };
}

/** "3/4", "1/2"… when the fill is close to a line on the jigger, else null (go by the ml line). */
export function fraction(fill: number): string | null {
  if (fill >= 0.985) return "1";
  const near = FRACTIONS.find((f) => Math.abs(f - fill) < 0.025);
  if (!near) return null;
  return { 0.25: "1/4", 0.5: "1/2", 0.75: "3/4" }[near] ?? (near < 0.5 ? "1/3" : "2/3");
}

/**
 * The height (0..1) a liquid reaches in a cone-shaped cup filled to `fill` of its volume: the cup
 * widens towards the top (bottom radius `rb`, top `rt`), so half the volume sits above half height.
 */
export function levelFor(fill: number, rb: number, rt: number): number {
  const vol = (h: number) => {
    const r = rb + (rt - rb) * h;
    return h * (rb * rb + rb * r + r * r);
  };
  const total = vol(1);
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (vol(mid) / total < fill) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * The words for a jigger measure: "Büyük kabı (60 ml) iki kez doldur, sonra küçük kabı yarıya kadar."
 * In the visitor's unit (Barım 2.0): the same 30/60 ml jigger reads as 1/2 oz or 3/6 cl.
 */
export function measureWords(m: Measure, unit: Unit = "ml"): L | null {
  const amt = (ml: number) => l(inUnit(ml, unit, "tr"), inUnit(ml, unit, "en"));
  if (m.kind === "jug") return l(`Ölçü kabıyla ${amt(m.ml).tr} ölç.`, `Measure ${amt(m.ml).en} with a measuring jug.`);
  if (m.kind !== "jigger") return null;
  const parts = m.fills.map((f) => {
    const cupTr = f.cup === 60 ? `büyük kabı (${cupLabel(60, unit)})` : `küçük kabı (${cupLabel(30, unit)})`;
    const cupEn = f.cup === 60 ? `the big cup (${cupLabel(60, unit)})` : `the small cup (${cupLabel(30, unit)})`;
    const fr = fraction(f.fill);
    const ml = amt(f.cup * f.fill);
    if (fr === "1") {
      const timesTr = f.times === 1 ? "" : ` ${TIMES_TR[f.times] ?? `${f.times} kez`}`;
      const timesEn = f.times === 1 ? "" : ` ${TIMES_EN[f.times] ?? `${f.times} times`}`;
      return l(`${cupTr}${timesTr} ağzına kadar doldur`, `fill ${cupEn} to the brim${timesEn}`);
    }
    if (fr) return l(`${cupTr} ${FR_TR[fr]} doldur (${ml.tr})`, `fill ${cupEn} ${FR_EN[fr]} (${ml.en})`);
    return l(`${cupTr} ${ml.tr} çizgisine kadar doldur`, `fill ${cupEn} to the ${ml.en} line`);
  });
  const join = (xs: string[], and: string) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")}, ${and} ${xs[xs.length - 1]}` : xs[0]);
  const tr = join(parts.map((p) => p.tr), "sonra");
  const en = join(parts.map((p) => p.en), "then");
  return l(cap(tr) + ".", cap(en) + ".");
}
const TIMES_TR: Record<number, string> = { 2: "iki kez", 3: "üç kez" };
const TIMES_EN: Record<number, string> = { 2: "twice", 3: "three times" };
const FR_TR: Record<string, string> = { "1/4": "dörtte bir", "1/3": "üçte bir", "1/2": "yarıya kadar", "2/3": "üçte iki", "3/4": "dörtte üç" };
const FR_EN: Record<string, string> = { "1/4": "a quarter full", "1/3": "a third full", "1/2": "half full", "2/3": "two-thirds full", "3/4": "three-quarters full" };
const cap = (s: string) => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);
export const fmt = (ml: number) => (Number.isInteger(ml) ? String(ml) : (Math.round(ml * 10) / 10).toFixed(1).replace(/\.0$/, ""));

// ───────────────────────────────────────────── the steps

const TOOLS: Record<string, L> = {
  shaker: l("Shaker", "Shaker"),
  fine: l("İnce süzgeç", "Fine strainer"),
  hawthorne: l("Yaylı süzgeç", "Hawthorne strainer"),
  mixing: l("Karıştırma bardağı", "Mixing glass"),
  spoon: l("Bar kaşığı", "Bar spoon"),
  julep: l("Julep süzgeci", "Julep strainer"),
  jigger: l("Jigger (30/60 ml · 1/2 oz)", "Jigger (30/60 ml · 1/2 oz)"),
  blender: l("Blender", "Blender"),
  swizzle: l("Swizzle çubuğu", "Swizzle stick"),
  kettle: l("Su ısıtıcısı", "Kettle"),
  pan: l("Küçük tencere", "Small pan"),
};

/** What each method needs on the counter. */
function toolsFor(method: Method, hot: boolean, pan: boolean): L[] {
  if (hot) return [TOOLS.jigger, pan ? TOOLS.pan : TOOLS.kettle, TOOLS.spoon];
  const k: Record<Method, string[]> = {
    shake: ["shaker", "jigger", "hawthorne", "fine"],
    dryshake: ["shaker", "jigger", "hawthorne", "fine"],
    stir: ["mixing", "jigger", "spoon", "julep"],
    build: ["jigger", "spoon"],
    blend: ["blender", "jigger"],
    swizzle: ["jigger", "swizzle"],
    layer: ["jigger", "spoon"],
  };
  return k[method].map((x) => TOOLS[x]);
}

/** Bitters and drops are counted in dashes: the same rule as the recipe card (formatAmount in ui.ts). */
const isDash = (p: Part, category?: string) => category === "bitters" || (p.ml > 0 && p.ml <= 3 && category !== "citrus");

/**
 * The steps for `servings` of a drink (already poured as the visitor asked: the 0% version if
 * so). `category` tells bitters from the rest, as the recipe card does.
 */
export function guideSteps(c: Pick<Cocktail, "method" | "ice" | "glass" | "garnish" | "note" | "hot"> & { parts: Part[] }, servings: number, category: (id: string) => string | undefined): Step[] {
  const n = Math.max(1, Math.min(MAX_SERVINGS, Math.round(servings)));
  const hot = isHotDrink(c);
  const pan = hot && n > 1;
  const neat = !hot && c.method === "build" && c.ice === "none";
  const inGlass = !pan && (hot || c.method === "build" || c.method === "swizzle" || c.method === "layer");
  const vessel: Vessel = pan ? "pan" : inGlass ? "glass" : c.method === "stir" ? "mixing" : c.method === "blend" ? "blender" : "shaker";
  const cap = vessel === "shaker" || vessel === "mixing" || vessel === "blender" ? CAPACITY[vessel] : inGlass ? 1 : n;
  // rounds of whole drinks: a full shaker each time, the rest in the last (3 sours: 2, then 1)
  const sizes = inGlass ? Array.from({ length: n }, () => 1) : Array.from({ length: Math.ceil(n / cap) }, (_, i) => Math.min(cap, n - i * cap));
  const rounds = sizes.length;
  const perRound = sizes[0];
  const up = c.ice === "none";
  // the glass: warmed for a hot drink, chilled for one served up, filled with ice for one served on the rocks
  // (a built or swizzled drink gets its ice as a step of its own, a frozen one needs none)
  const glassPrep = hot ? "warm" : neat || c.method === "layer" ? "chill" : inGlass || c.method === "blend" ? "none" : up ? "chill" : "ice";

  const steps: Step[] = [{ kind: "prep", tools: toolsFor(c.method, hot, pan), glass: c.glass, ice: c.ice, glassPrep, rounds, perRound }];
  const measureOf = (p: Part, k: number): Measure => {
    const ml = p.ml * k;
    return p.top ? { kind: "top", ml: Math.round(ml) } : p.ml === 0 ? { kind: "handful" } : isDash(p, category(p.id)) ? { kind: "dash", n: Math.max(1, Math.round(ml)) } : measure(ml);
  };
  const pours = (ps: Part[], into: Vessel): Step[] => ps.map((p) => ({ kind: "pour", id: p.id, into, measure: measureOf(p, perRound), perGlass: inGlass && n > 1 }));
  // a handful (mint) goes in first, to be pressed before the ice; sparkling ones last
  const handful = c.parts.filter((p) => !p.top && p.ml === 0);
  const body = c.parts.filter((p) => !p.top && p.ml !== 0);
  const tops = c.parts.filter((p) => p.top);
  const last = sizes[rounds - 1];
  const repeat: Step = { kind: "repeat", rounds, ...(last !== perRound ? { last: { servings: last, pours: c.parts.map((p) => ({ id: p.id, measure: measureOf(p, last) })) } } : {}) };

  if (hot) {
    steps.push(...pours([...handful, ...body, ...tops], vessel));
    if (pan) steps.push({ kind: "work", method: "heat", seconds: SECONDS.heat, what: l("Isıt", "Warm it"), how: l("Kısık ateşte ısıt: buğulansın ama kaynamasın. Sonra ısınmış bardaklara paylaştır.", "Warm over a low flame until it steams, never boiling. Then share it between the warmed glasses.") });
    else steps.push({ kind: "work", method: "build", seconds: 0, what: l("Karıştır", "Stir"), how: l("Bir kez karıştır; sıcakken servis et.", "Stir once; serve while it steams.") });
  } else if (c.method === "build") {
    // over ice as a rule; with a handful (mint) it is pressed with the sugar and citrus first, then the ice
    const ice: Step[] = neat ? [] : [{ kind: "ice", into: "glass", ice: c.ice }];
    if (handful.length) steps.push(...pours([...handful, ...body], "glass"), ...ice);
    else steps.push(...ice, ...pours(body, "glass"));
    steps.push(...pours(tops, "glass"));
    steps.push({ kind: "work", method: "build", seconds: 0, what: l("Nazikçe karıştır", "A gentle stir"), how: neat ? l("Gerekiyorsa bar kaşığıyla bir kez, nazikçe; köpüğü kaçırma.", "If it needs it, one gentle turn of the bar spoon; keep the bubbles.") : l("Bar kaşığıyla bir kez, dipten yukarı.", "One turn of the bar spoon, from the bottom up.") });
  } else if (c.method === "layer") {
    // the heaviest first, in the order layers.ts gives (a 0% version's stand-ins settle in their own),
    // a handful pressed at the bottom first, drops and anything that cannot be a layer last; no ice, no stir
    const order = planLayers(c.parts).order.map((x) => x.id);
    const layered = order.map((id) => c.parts.find((p) => p.id === id)!);
    const rest = c.parts.filter((p) => !order.includes(p.id) && !handful.includes(p));
    steps.push(...pours(handful, "glass"), ...pours(layered, "glass").map((s, i) => ({ ...s, layer: i + 1 }) as Step), ...pours(rest, "glass"));
    steps.push({ kind: "work", method: "layer", seconds: 0, what: l("Karıştırma", "Do not stir"), how: l("Katmanlar bir an otursun; bardağı sallamadan hemen servis et.", "Let the layers settle for a moment; serve at once without tipping the glass.") });
  } else if (c.method === "swizzle") {
    steps.push(...pours([...handful, ...body], "glass"), { kind: "ice", into: "glass", ice: "crushed" });
    steps.push({ kind: "work", method: "swizzle", seconds: SECONDS.swizzle, what: l("Swizzle", "Swizzle"), how: l("Çubuğu avuçlarının arasında hızla döndür; bardak buğulanana kadar. Üstüne biraz daha kırık buz.", "Spin the stick fast between your palms until the glass frosts. Crown with more crushed ice.") });
    steps.push(...pours(tops, "glass"));
  } else {
    steps.push(...pours([...handful, ...body], vessel));
    if (c.method === "dryshake") steps.push({ kind: "work", method: "dryshake", dry: true, seconds: SECONDS.dryshake, what: l("Buzsuz çalkala", "Dry shake"), how: l("Buz koymadan, kapağı sıkıca kapat ve çalkala: köpük burada doğar.", "No ice yet: close the shaker tight and shake. This is where the foam is born.") });
    if (c.method === "blend") {
      steps.push({ kind: "ice", into: "blender", ice: "crushed" });
      steps.push({ kind: "work", method: "blend", seconds: SECONDS.blend, what: l("Blenderdan geçir", "Blend"), how: l("Pürüzsüz olana kadar çek.", "Blend until smooth.") });
    } else {
      steps.push({ kind: "ice", into: vessel, ice: "cube" });
      const shake = c.method === "shake" || c.method === "dryshake";
      steps.push(
        shake
          ? { kind: "work", method: c.method, seconds: SECONDS.shake, what: l("Çalkala", "Shake"), how: l("Kapağı sıkıca kapat ve sert çalkala; shaker buz gibi olana kadar.", "Close it tight and shake hard, until the shaker is frosted.") }
          : { kind: "work", method: "stir", seconds: SECONDS.stir, what: l("Karıştır", "Stir"), how: l("Bar kaşığını bardağın kenarında sessizce döndür; buz çatırdamasın.", "Turn the bar spoon round the side of the glass, quietly; the ice should not clatter.") },
      );
    }
    steps.push({ kind: "strain", double: c.method === "shake" || c.method === "dryshake", over: c.method === "blend" ? "none" : c.ice, into: perRound, ...(c.method === "blend" ? { blend: true } : {}) });
    steps.push(...pours(tops, "glass"));
  }
  if (rounds > 1) steps.push(repeat);
  steps.push({ kind: "garnish", garnish: c.garnish, note: c.note });
  steps.push({ kind: "serve", hot });
  return steps;
}

// ───────────────────────────────────────────── the words

export const INTO: Record<Vessel, L> = {
  shaker: l("Shaker'a", "Into the shaker"),
  mixing: l("Karıştırma bardağına", "Into the mixing glass"),
  glass: l("Bardağa", "Into the glass"),
  blender: l("Blendera", "Into the blender"),
  pan: l("Tencereye", "Into the pan"),
};

/** How the glass gets ready while the drink is made. */
export const GLASS_PREP: Record<"chill" | "warm" | "ice" | "none", L | null> = {
  chill: l("Bardağı buzlu suyla doldurup kenara koy: içki hazır olunca boşaltırsın, kadeh soğuk kalır.", "Fill the glass with ice and water and set it aside: empty it when the drink is ready, and the glass stays cold."),
  warm: l("Bardağa sıcak su doldurup ısıt; dökmeden hemen önce boşalt.", "Warm the glass with hot water; empty it just before you pour."),
  ice: l("Bardağı ağzına kadar buzla doldur: buz ne kadar çoksa içki o kadar yavaş sulanır.", "Fill the glass to the top with ice: the more ice, the slower it melts."),
  none: null,
};

/** "Şerefe" in each world's voice, said at the end. */
export const CHEERS: Record<WorldId, string> = {
  maison: "Santé",
  anatolia: "Şerefe",
  cosmos: "Ad astra",
  jazz: "Here's how!",
  sakura: "Kanpai 乾杯",
  alchemist: "Prosit",
  tiki: "Okole maluna",
  boreal: "Skål",
  riviera: "Salute",
};
