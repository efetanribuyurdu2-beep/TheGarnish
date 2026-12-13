/**
 * The Cocktail Book in depth: for every drink in /book, its history (researched;
 * contested origins are told as such), a step-by-step method, why it works,
 * classic variations and a bartender's note. Rendered by CocktailBook.tsx under
 * each spread ("the leaf"). Entries live in bookDetail*.ts by chapter.
 */
import { CANON } from "@/data/bookDetailCanon";
import { GOLDEN } from "@/data/bookDetailGolden";
import { ISLANDS } from "@/data/bookDetailIslands";
import { EXTRAS } from "@/data/bookDetailExtras";
import type { BookDetail } from "@/data/bookDetailTypes";

export type { BookDetail };
export const BOOK_DETAIL: Record<string, BookDetail> = { ...CANON, ...GOLDEN, ...ISLANDS, ...EXTRAS };
