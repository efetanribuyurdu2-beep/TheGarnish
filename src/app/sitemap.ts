import type { MetadataRoute } from "next";
import { COCKTAILS } from "@/core/data/cocktails";
import { INGREDIENTS } from "@/core/data/ingredients";
import { PAGE_ITEMS } from "@/lib/pages";
import { siteUrl } from "@/lib/siteUrl";

/** Every page a search engine should know: the menu's pages, each drink and each ingredient. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  // pages made of the visitor's own data say nothing to a search engine
  const own = new Set(["/defter", "/bar", "/collection", "/passport", "/party"]);
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    ...PAGE_ITEMS.filter(([href]) => !own.has(href)).map(([href]) => ({ url: `${base}${href}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...COCKTAILS.map((c) => ({ url: `${base}/cocktails/${c.id}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...INGREDIENTS.map((i) => ({ url: `${base}/cellar/${i.id}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
