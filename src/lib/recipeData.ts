import { GARNISHES, ROOTS } from "@/core/data/cocktails";
import { ingredientById } from "@/core/data/ingredients";
import { analyse } from "@/core/balance";
import type { Cocktail, L, Lang, WorldId } from "@/core/types";
import { formatAmount, GLASS_LABEL, isHot, stepsFor } from "@/lib/ui";
import { isZeroCocktail } from "@/core/zero";

/** The first sentence of a story: the page's description. */
export const firstSentence = (text: string) => text.split(/(?<=[.!?])\s/)[0];

/** The world a drink's card is drawn in: its own, or Maison for the classics and the season's drinks. */
export const cardWorld = (c: Cocktail): WorldId => (c.world === "all" ? "maison" : c.world);

/** How long a drink takes to make, as ISO 8601: a minute or two to build, three to shake or stir, longer to blend or heat. */
function minutes(c: Cocktail): number {
  if (isHot(c)) return 10;
  if (c.method === "blend") return 5;
  if (c.method === "build") return 2;
  return 3;
}

/**
 * schema.org Recipe for a drink's page (Google's recipe results): the same ingredients,
 * steps, glass and calories the page shows, in the visitor's language, with the drink's
 * share card as its image. `told`: the book's own steps, when the page shows those. `base` is the site's address (siteUrl()). No ratings: we have none.
 */
export function recipeLd(c: Cocktail, lang: Lang, base: string, told?: L[]) {
  const a = analyse(c.parts, c.method);
  const card = (f: "wide" | "tall") => `${base}/api/card?c=${c.id}.${cardWorld(c)}.${lang}&f=${f}`;
  const family = ROOTS.find((r) => r.id === c.root);
  const zero = isZeroCocktail(c);
  const spirit = ingredientById(c.parts[0]?.id ?? "");
  const ingredient = c.parts.map((p) => {
    const ing = ingredientById(p.id);
    const name = ing ? ing.name[lang] : p.id;
    return p.ml > 0 || ing?.category === "bitters" ? `${formatAmount(p.ml, lang, p.top, ing?.category)} ${name}` : `${name} (${formatAmount(0, lang)})`;
  });
  const steps = told ? told.map((x) => x[lang]) : [...stepsFor(c, lang), ...(c.note ? [c.note[lang]] : [])];
  const garnish = GARNISHES[c.garnish];
  if (garnish && c.garnish !== "none") steps.push(`${lang === "tr" ? "Garnitür" : "Garnish"}: ${garnish[lang]}.`);
  const time = `PT${minutes(c)}M`;
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: c.name[lang],
    url: `${base}/cocktails/${c.id}`,
    image: [card("wide"), card("tall")],
    description: firstSentence(c.story[lang]),
    author: { "@type": "Organization", name: "Garnish", url: base },
    inLanguage: lang,
    recipeCategory: lang === "tr" ? "Kokteyl" : "Cocktail",
    keywords: [family?.name[lang], spirit?.name[lang], GLASS_LABEL[c.glass]?.[lang], zero ? (lang === "tr" ? "alkolsüz" : "alcohol-free") : undefined].filter(Boolean).join(", "),
    recipeYield: lang === "tr" ? "1 kadeh" : "1 drink",
    prepTime: time,
    totalTime: time,
    recipeIngredient: ingredient,
    recipeInstructions: steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
    nutrition: { "@type": "NutritionInformation", calories: `${Math.round(a.kcal)} calories`, servingSize: `${Math.round(a.finalVolume)} ml` },
  };
}

/** JSON for a <script type="application/ld+json">: `<` escaped so no text can close the tag. */
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
