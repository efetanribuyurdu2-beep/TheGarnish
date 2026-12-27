import type { Metadata } from "next";
import { cleanName } from "@/lib/newyear";
import { cardSeason } from "@/lib/seasons";
import { readShare } from "@/lib/share";
import { CardPage } from "@/app/kart/[code]/CardPage";

type Props = { params: Promise<{ code: string }>; searchParams: Promise<{ ad?: string }> };

/** Social preview: the season's card itself (with the sender's name) as og:image. Never indexed: it is a letter. */
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { code } = await params;
  const from = cleanName((await searchParams).ad);
  const s = readShare(code);
  if (!s) return { title: "Garnish — Cocktail Worlds", robots: { index: false } };
  const { card } = cardSeason(s.cocktail);
  const title = `${card.title[s.lang]} · Garnish`;
  const description = `${from ? card.from[s.lang].replace("{name}", from) : card.anon[s.lang]}: ${s.cocktail.name[s.lang]}.`;
  const image = { url: `/api/card?c=${encodeURIComponent(code)}&ny=${encodeURIComponent(from || "1")}`, width: 1200, height: 630, alt: card.title[s.lang] };
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { title, description, images: [image], type: "website", siteName: "Garnish — Cocktail Worlds", locale: s.lang === "tr" ? "tr_TR" : "en_GB" },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default async function Page({ params, searchParams }: Props) {
  const { code } = await params;
  return <CardPage code={code} from={cleanName((await searchParams).ad)} />;
}
