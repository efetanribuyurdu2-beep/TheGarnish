import { COCKTAILS } from "@/core/data/cocktails";
import type { Metadata } from "next";
import { cardWorld, firstSentence, ldJson, recipeLd } from "@/lib/recipeData";
import { shownNow } from "@/lib/serverPrefs";
import { siteUrl } from "@/lib/siteUrl";
import { bookPage } from "@/lib/bookPage";
import { CocktailDetail } from "@/app/cocktails/[id]/CocktailDetail";

// user creations live in the browser, so unknown ids are drawn there (the page asks for them)
export const dynamicParams = true;

/** Title, description and social preview in the visitor's language: the drink's card in its own world (classics in Maison). */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const [{ id }, { lang }] = await Promise.all([params, shownNow()]);
  const c = COCKTAILS.find((x) => x.id === id);
  if (!c) return { robots: { index: false } }; // the visitor's own drink, or none (Lost): not for search engines. Not notFound(): thrown in a page it loads the world's file before the site's and the world loses its face
  const title = `${c.name[lang]} · Garnish`;
  const description = firstSentence(c.story[lang]);
  const image = { url: `/api/card?c=${c.id}.${cardWorld(c)}.${lang}`, width: 1200, height: 630, alt: c.name[lang] };
  return {
    title,
    description,
    alternates: { canonical: `/cocktails/${c.id}` },
    openGraph: { title, description, images: [image] },
    twitter: { card: "summary_large_image", images: [image.url] },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, { lang }] = await Promise.all([params, shownNow()]);
  const c = COCKTAILS.find((x) => x.id === id);
  const book = bookPage(id);
  return (
    <>
      {/* the recipe for search engines (schema.org Recipe), in the language the page is drawn in */}
      {c && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(recipeLd(c, lang, siteUrl(), book?.d.steps)) }} />}
      <CocktailDetail id={id} book={book} />
    </>
  );
}
