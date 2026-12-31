import { INGREDIENTS } from "@/core/data/ingredients";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { firstSentence } from "@/lib/recipeData";
import { shownNow } from "@/lib/serverPrefs";
import { IngredientDetail } from "@/app/cellar/[id]/IngredientDetail";

/** The ingredient's name and the first line of its story, in the visitor's language. */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const [{ id }, { lang }] = await Promise.all([params, shownNow()]);
  const ing = INGREDIENTS.find((x) => x.id === id);
  if (!ing) return {};
  const title = `${ing.name[lang]} · Garnish`;
  const description = firstSentence(ing.story[lang]);
  return { title, description, alternates: { canonical: `/cellar/${ing.id}` }, openGraph: { title, description } };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!INGREDIENTS.some((x) => x.id === id)) notFound();
  return <IngredientDetail id={id} />;
}
