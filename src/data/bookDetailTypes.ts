import type { L } from "@/core/types";

export interface BookDetail {
  history: L[]; // paragraphs
  steps: L[]; // the method, in order
  why: L; // why it works
  variations: { name: L; note: L }[];
  tip: L; // the bartender's note
}

export const l = (tr: string, en: string): L => ({ tr, en });

/** Variations whose names are Turkish words: what they are called in English. */
const EN: Record<string, string> = {
  "Ev yapımı kordiyal": "Homemade cordial",
  "Klasik Meksika usulü": "The classic Mexican way",
  "Cheryl Cook hâli": "Cheryl Cook's version",
  "Şili usulü": "The Chilean way",
  "Julie Reiner hâli": "Julie Reiner's version",
  "İlk hâli": "The first version",
  "Konyaklı Sazerac": "Cognac Sazerac",
  "Yarı yarıya": "Half and half",
  "Lavanta Bee's Knees": "Lavender Bee's Knees",
  "Savoy hâli": "The Savoy version",
  "1928 hâli": "The 1928 version",
  "Lady yumurtasız": "Lady without egg",
  "Cocchi hâli": "The Cocchi version",
  "Hafif hâli": "A lighter one",
  "Pastis ile": "With pastis",
  "Kina hâli": "The Kina version",
  "Karıştırılmış Vesper": "Stirred Vesper",
  "1944 hâli": "The 1944 version",
  "Çalkalanmış hâli": "Shaken",
  "1934 hâli": "The 1934 version",
  "1950 hâli": "The 1950 version",
  "1973 hâli": "The 1973 version",
  "Melisalı Hugo": "Lemon balm Hugo",
  "Vermeire hâli": "Vermeire's version",
  "Aquafaba ile": "With aquafaba",
};
export const v = (name: string, tr: string, en: string) => ({ name: l(name, EN[name] ?? name), note: l(tr, en) });
