import type { Metadata } from "next";
import { cleanName } from "@/lib/newyear";
import { readShare } from "@/lib/share";
import { NewYearCardPage } from "@/app/kart/[code]/NewYearCardPage";

type Props = { params: Promise<{ code: string }>; searchParams: Promise<{ ad?: string }> };

const TITLE = { tr: "Mutlu Yıllar", en: "Happy New Year" };
const LINE = {
  tr: (n: string, d: string) => (n ? `${n} sana yeni yıl için bir kadeh gönderdi: ${d}.` : `Yeni yıl için bir kadeh: ${d}.`),
  en: (n: string, d: string) => (n ? `${n} has sent you a glass for the new year: ${d}.` : `A glass for the new year: ${d}.`),
};

/** Social preview: the New Year card itself (with the sender's name) as og:image. Never indexed: it is a letter. */
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { code } = await params;
  const from = cleanName((await searchParams).ad);
  const s = readShare(code);
  if (!s) return { title: "Garnish — Cocktail Worlds", robots: { index: false } };
  const title = `${TITLE[s.lang]} · Garnish`;
  const description = LINE[s.lang](from, s.cocktail.name[s.lang]);
  const image = { url: `/api/card?c=${encodeURIComponent(code)}&ny=${encodeURIComponent(from || "1")}`, width: 1200, height: 630, alt: TITLE[s.lang] };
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
  return <NewYearCardPage code={code} from={cleanName((await searchParams).ad)} />;
}
