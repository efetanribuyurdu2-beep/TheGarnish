import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { COOKIE, shownFor, type Shown } from "@/lib/prefsCookie";
import { PAGE_ITEMS } from "@/lib/pages";
import { tr as translate } from "@/lib/ui";

/** On the server: the visitor's world, palette, language and 0% switch (the `garnish` cookie, or a first visit). */
export async function shownNow(): Promise<Shown> {
  const [jar, head] = await Promise.all([cookies(), headers()]);
  return shownFor(jar.get(COOKIE)?.value, head.get("accept-language"));
}

/** A page's title and description in the visitor's language, from its line in the Garnish menu. */
export async function pageMeta(href: string): Promise<Metadata> {
  const { lang } = await shownNow();
  const item = PAGE_ITEMS.find(([h]) => h === href);
  if (!item) return {};
  const title = `${translate(lang, item[1])} · Garnish`;
  return { title, description: item[2][lang], alternates: { canonical: href }, openGraph: { title, description: item[2][lang] } };
}
