import { COCKTAILS } from "@/core/data/cocktails";
import type { L } from "@/core/types";
import { BOOK_FROM_SITE } from "@/data/book";
import { BOOK_DETAIL, type BookDetail } from "@/data/bookDetail";
import { fold } from "@/lib/search";

export interface BookPage {
  d: BookDetail;
  /** the page's number in the book's reading order, how many there are, and the next one (the last leads to the first) */
  n: number;
  of: number;
  next: { id: string; name: L };
  /** a variation's name (Turkish) → the site's own recipe for it */
  links: Record<string, string>;
}

const BY_NAME = new Map(COCKTAILS.map((c) => [fold(c.name.en), c.id]));

/**
 * The Cocktail Book's page on a drink (roadmap 1.9), picked on the server: the whole book is
 * ~150 KB of text, so a drink's page is sent its own and nothing else. Undefined for the rest.
 */
export function bookPage(id: string): BookPage | undefined {
  const at = BOOK_FROM_SITE.indexOf(id);
  const d = BOOK_DETAIL[id];
  if (at < 0 || !d) return undefined;
  const nextId = BOOK_FROM_SITE[(at + 1) % BOOK_FROM_SITE.length];
  const links: Record<string, string> = {};
  for (const x of d.variations) {
    const to = BY_NAME.get(fold(x.name.en));
    if (to && to !== id) links[x.name.tr] = to;
  }
  return { d, n: at + 1, of: BOOK_FROM_SITE.length, next: { id: nextId, name: COCKTAILS.find((c) => c.id === nextId)!.name }, links };
}
