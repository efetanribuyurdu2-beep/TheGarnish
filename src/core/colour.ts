import type { Ingredient } from "./types";

/**
 * The colour of a mixed drink. Light goes through it, so colours are not averaged like paint: every ingredient takes away its
 * part of the light (Beer's law), and a spoonful of crème de cassis makes a glass of sparkling wine ruby.
 * Juices, cream and coconut also throw light back (Kubelka–Munk): the more of them, the more the drink is seen by its own surface.
 * One ingredient on its own keeps its own colour.
 */

/** how a strong colour looks thinned to one part in eight: near black in the bottle, it is garnet, violet or amber in a glass */
const THINNED: Record<string, string> = {
  // berries, wine, red bitters
  "creme-de-cassis": "#c4324f", chambord: "#c83850", "creme-de-mure": "#ba3260", grenadine: "#f0606a", "cherry-heering": "#cc4650", "sloe-gin": "#e07a90", "pink-gin": "#fcdce4",
  "red-wine": "#c44a58", port: "#c8505c", "sweet-vermouth": "#cf8264", "px-sherry": "#b87a4e", campari: "#f4705a", aperol: "#fba370", angostura: "#dca080", peychauds: "#f08a86",
  pomegranate: "#e0707c", salgam: "#cc5478", cranberry: "#ec8088", "sour-cherry-juice": "#cc4a56", cherry: "#cc4656", sumac: "#e08a88",
  "hibiscus-syrup": "#e2607c", "hibiscus-tea": "#dc6478", "raspberry-syrup": "#ea5c78", "strawberry-syrup": "#f4808c", "shiso-syrup": "#e86c98", kizilcik: "#ea6474",
  "lingonberry-syrup": "#ea6474", "pomegranate-molasses": "#cc5058", "mulberry-molasses": "#9c4a64", "fig-syrup": "#d0909c",
  // violet, blue, green
  violette: "#b9a6e8", "lavender-syrup": "#dccaee", "blueberry-syrup": "#a07cb4", "butterfly-pea": "#8ca0e4", "blue-curacao": "#7cc4f2",
  "creme-de-menthe": "#9ce4b4", midori: "#c4f0a4", "pandan-syrup": "#bce4ac",
  // coffee, cocoa, cola, dark amari
  "coffee-liqueur": "#84461a", "kahve-likoru-turk": "#7e421a", espresso: "#6a3410", "turkish-coffee": "#6a3814", "cold-brew": "#8e4c1c", "filter-coffee": "#a05f28",
  "cacao-dark": "#a45e2c", "chocolate-syrup": "#84461f", "chocolate-bitters": "#a87850", cola: "#9e602e", chinotto: "#bc8450", kvass: "#cc9860", "black-tea": "#d89058",
  jagermeister: "#b88050", fernet: "#ac7c50", cynar: "#b48c58", demirhindi: "#c49064", "allspice-dram": "#cc9068", worcestershire: "#a87850", "dark-rum": "#c08a58", stout: "#6c4426",
  // alcohol-free stand-ins
  "zero-red": "#c44a58", "zero-rosso": "#cf8264", "zero-aperitivo": "#f4705a", "zero-amaro": "#b88050", "zero-coffee": "#84461a", "zero-bitters": "#dca080", "zero-stout": "#744c2c",
};

/** how much light it throws back (an opaque ingredient 1, a citrus juice 0.18, anything clear 0) */
const CLOUD: Record<string, number> = {
  cream: 2.4, ayran: 2.4, "condensed-milk": 2.2, "coconut-milk": 2.2, coconut: 2.2, baileys: 1.4, tomato: 1.2, orgeat: 0.9, orange: 0.8, pineapple: 0.7, "pineapple-fresh": 0.7,
  "egg-white": 0.5, aquafaba: 0.4, apple: 0.5, mandarin: 0.5, lychee: 0.5, "yuzu-liqueur": 0.5, limoncello: 0.35, lemonade: 0.35, "blood-orange": 0.3, bergamot: 0.3, "wheat-beer": 0.3,
};

const line = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const curve = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
/** a colour as the light it lets through, per channel; never all of it, never none */
const light = (hex: string) => [1, 3, 5].map((i) => Math.max(0.0015, Math.min(0.995, line(parseInt(hex.slice(i, i + 2), 16) / 255))));

export function mixColour(parts: { ing: Ingredient; ml: number }[], volume: number): string {
  const all = [0, 0, 0]; // the light taken on the way through
  const clear = [0, 0, 0]; // the clear ingredients' part of it
  const dye = [0, 0, 0]; // and the strong colours'
  const own = [0, 0, 0]; // what the cloudy ones keep of the light they throw back
  let cloud = 0;
  for (const { ing, ml } of parts) {
    if (!ml) continue;
    const w = ml / volume;
    const thin = THINNED[ing.id] && light(THINNED[ing.id]);
    const s = thin ? 0 : (CLOUD[ing.id] ?? (ing.opaque ? 1 : ing.category === "citrus" ? 0.18 : 0));
    cloud += w * s;
    light(ing.color).forEach((v, i) => {
      const a = -Math.log(v);
      const fade = thin ? Math.max(0.3, Math.min(1.1, Math.log(a / -Math.log(thin[i])) / Math.log(8))) : ing.category === "citrus" ? 0.62 : 0.85;
      const taken = a * w ** fade;
      all[i] += taken;
      if (s) own[i] += (w * s * (1 - v) ** 2) / (2 * v);
      else (thin ? dye : clear)[i] += taken;
    });
  }
  const seen = 1 - Math.exp(-((cloud / 0.22) ** 1.6)); // from looking through it to looking at it
  return (
    "#" +
    all
      .map((a, i) => {
        const through = Math.exp(-a);
        if (cloud < 0.01) return through;
        const k = (own[i] + 0.16 * clear[i]) / cloud + 0.15 * (dye[i] / cloud) ** 1.5;
        return through ** (1 - seen) * (1 + k - Math.sqrt(k * k + 2 * k)) ** seen;
      })
      .map((v) => Math.round(255 * curve(Math.min(1, v))).toString(16).padStart(2, "0"))
      .join("")
  );
}
