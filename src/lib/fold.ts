/** Folding text for search and counting: no data imports, so the smallest bundle can use it. */

/** Lower case, no accents, no Turkish dots, no apostrophes: "Kına" meets "kina", "Glögg" "glogg", "Piña" "pina", "Bee's" "bees", "İ" and "I" "i". */
export function fold(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ı/g, "i")
    .replace(/ø/g, "o")
    .replace(/æ/g, "ae")
    .replace(/œ/g, "oe")
    .replace(/ß/g, "ss")
    .replace(/['’`]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
