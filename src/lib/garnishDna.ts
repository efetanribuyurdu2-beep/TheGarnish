import type { Flavor, L, Profile, WorldId } from "@/core/types";
import { AXES, leaningOf, PALATE_MIN, TASTE, type Base, type Palate } from "./palate";

const titles: Record<Flavor | "balanced", L> = {
  sweet: { tr: "Kadife Asi", en: "The Velvet Rebel" },
  sour: { tr: "Narenciye Gezgini", en: "The Citrus Nomad" },
  bitter: { tr: "Acı Tutkunu", en: "The Bitter Romantic" },
  strong: { tr: "Gece Klasikçisi", en: "The Midnight Purist" },
  fresh: { tr: "Deniz Esintisi", en: "The Sea Breeze" },
  aromatic: { tr: "Botanik Ruh", en: "The Botanical Soul" },
  balanced: { tr: "Denge Ustası", en: "The Harmonist" },
};

/** Use the same weighted map as the radar. Don't infer a favourite from low ratings alone. */
export function garnishDna(p: Palate | null, base: Base) {
  if (!p || p.ratedDrinks < PALATE_MIN || !p.liked) return null;
  const { more } = leaningOf(p, base);
  const lead = more[0];
  // leaningOf always picks an axis, even at the exact catalogue mean.
  const balanced = (p.profile[lead] - base.mean[lead]) / base.spread[lead] <= 0.15;
  const notes = (lang: "tr" | "en") => more.map((axis) => TASTE[axis][lang]).join("  ·  ");
  return {
    title: titles[balanced ? "balanced" : lead],
    notes: balanced ? { tr: "dengeli", en: "balanced" } : { tr: notes("tr"), en: notes("en") },
    profile: p.profile,
  };
}

export type Dna = NonNullable<ReturnType<typeof garnishDna>>;

// Six families of engraved loops, one per taste. Each world's symmetry stays constant
// while the palate changes the length and curvature of each family.
const petals: Record<WorldId, number> = {
  maison: 12, anatolia: 8, cosmos: 7, jazz: 16, sakura: 5,
  alchemist: 9, tiki: 10, boreal: 6, riviera: 4,
};

export function engraving(profile: Profile, world: WorldId) {
  const count = petals[world];
  return AXES.map((axis, i) => {
    const value = profile[axis] / 5;
    const length = 55 + 38 * value;
    const width = 10 + i * 5 + 12 * value;
    const path = `M0 -9 C${width} -29 ${width} -${length} 0 -${length} C-${width} -${length} -${width} -29 0 -9Z`;
    const angles = Array.from({ length: count }, (_, j) => (j + i / 8) * 360 / count);
    return { path, angles };
  });
}
