import { analyse } from "@/core/balance";
import type { Cocktail, Flavor, L, Mood, SeasonId, WorldId } from "@/core/types";
import { isHot } from "@/lib/ui";
import { isZeroCocktail } from "@/core/zero";

/**
 * İçki Falı (/fal): three questions that say nothing about drinks (an evening, a taste, a moment),
 * then a card. The answers become a taste to look for; the drink whose own taste has that shape
 * (its profile from analyse(), compared by shape, not size) is the one on the card. The same
 * answers always read the same drink, so the fortune feels true; a little salt from the answers
 * keeps near-ties from always landing on the same few drinks.
 */

const l = (tr: string, en: string): L => ({ tr, en });

export interface FalOption {
  id: string;
  name: L;
  /** the taste it leans to */
  w: Partial<Record<Flavor, number>>;
  moods?: Mood[];
  /** a warm evening: hot drinks come forward, and only then */
  warm?: boolean;
}

export interface FalQuestion {
  id: string;
  ask: L;
  options: FalOption[];
}

export const QUESTIONS: FalQuestion[] = [
  {
    id: "evening",
    ask: l("Bir akşam seç", "Choose an evening"),
    options: [
      { id: "terrace", name: l("Denize bakan bir teras", "A terrace above the sea"), w: { fresh: 2, sour: 1 }, moods: ["sunset", "tropical"] },
      { id: "table", name: l("Mum ışığında bir sofra", "A candlelit table"), w: { aromatic: 2, sweet: 1 }, moods: ["romantic"] },
      { id: "club", name: l("Gece yarısı bir caz kulübü", "A jazz club at midnight"), w: { strong: 2, bitter: 1 }, moods: ["nightcap"] },
      { id: "snow", name: l("Karlı bir gece, sıcak bir köşe", "A snowy night, a warm corner"), w: { sweet: 1, aromatic: 1.5, strong: 1 }, moods: ["fireside"], warm: true },
    ],
  },
  {
    id: "taste",
    ask: l("Bir tat seç", "Choose a taste"),
    options: [
      { id: "lemon", name: l("Limon kabuğu", "Lemon peel"), w: { sour: 2, fresh: 1 } },
      { id: "honey", name: l("Bal", "Honey"), w: { sweet: 2, aromatic: 0.5 } },
      { id: "orange", name: l("Acı portakal", "Bitter orange"), w: { bitter: 2, aromatic: 1 } },
      { id: "mint", name: l("Taze nane", "Fresh mint"), w: { fresh: 2, sweet: 0.5 } },
    ],
  },
  {
    id: "moment",
    ask: l("Bir an seç", "Choose a moment"),
    options: [
      { id: "laugh", name: l("Bir kahkaha", "A burst of laughter"), w: { sweet: 1, fresh: 1 }, moods: ["celebrate", "brunch"] },
      { id: "talk", name: l("Sabaha kadar sohbet", "Talking until dawn"), w: { aromatic: 1, bitter: 1 }, moods: ["nightcap", "fireside"] },
      { id: "dance", name: l("Bir dans", "A dance"), w: { fresh: 1, sour: 1 }, moods: ["party", "tropical"] },
      { id: "stars", name: l("Sessizce yıldızlara bakmak", "Watching the stars in silence"), w: { strong: 1, aromatic: 1 }, moods: ["romantic", "nightcap"] },
    ],
  },
];

const FLAVORS: Flavor[] = ["sweet", "sour", "bitter", "strong", "fresh", "aromatic"];

/** How each world turns the card over: the first line of the fortune, in the host's voice. */
export const OPENER: Record<WorldId, L> = {
  maison: l("Kartlar açıldı.", "The cards are turned."),
  anatolia: l("Fincan soğudu, telve konuştu.", "The cup has cooled; the grounds have spoken."),
  cosmos: l("Yıldızlar hizalandı.", "The stars have aligned."),
  jazz: l("İğne plağa düştü.", "The needle drops."),
  sakura: l("Omikuji açıldı: daikichi, büyük şans.", "The omikuji unfolds: daikichi, great luck."),
  alchemist: l("İmbikte son bir damla kaldı.", "One last drop in the alembic."),
  tiki: l("Şişedeki not açıldı.", "The note in the bottle unrolls."),
  boreal: l("Runlar karın üstüne düştü.", "The runes fall on the snow."),
  riviera: l("Kadehteki şarap döndü, durdu.", "The wine turns in the glass, and settles."),
};

/** The fortune itself, by the drink's leading taste: light, kind, never more than a hint. */
export const LINE: Record<Flavor, L> = {
  fresh: l("Ferah bir rüzgâr esiyor; beklemediğin güzel bir haber yolda.", "A fresh breeze: good news you did not expect is on its way."),
  sweet: l("Tatlı bir sürpriz yakında; gülümsemen bir süre yerinde kalacak.", "A sweet surprise is near; your smile will stay a while."),
  sour: l("Keskin bir zekâ, parlak bir kahkaha: bu akşam son söz senin.", "A sharp wit, a bright laugh: tonight the last word is yours."),
  bitter: l("Derin bir sohbet görünüyor, akılda kalan cinsten.", "A deep conversation ahead, the kind that stays with you."),
  strong: l("Cesur bir karar, unutulmayacak bir akşam.", "A bold decision, an evening to remember."),
  aromatic: l("Bir koku, bir anı: uzun bir hikâyenin ilk sayfası.", "A scent, a memory: the first page of a long story."),
};

export const optionOf = (q: number, id: string | undefined) => QUESTIONS[q]?.options.find((o) => o.id === id);

/** FNV-1a, folded to [0, 1): the salt that breaks near-ties the same way for the same answers. */
function salt(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) / 0x1_0000_0000;
}

/** Correlation of two tastes: their shape (which notes lead), not how loud they are. */
function alike(a: Record<Flavor, number>, b: Record<Flavor, number>): number {
  const ma = FLAVORS.reduce((s, f) => s + a[f], 0) / FLAVORS.length;
  const mb = FLAVORS.reduce((s, f) => s + b[f], 0) / FLAVORS.length;
  let ab = 0;
  let aa = 0;
  let bb = 0;
  for (const f of FLAVORS) {
    const x = a[f] - ma;
    const y = b[f] - mb;
    ab += x * y;
    aa += x * x;
    bb += y * y;
  }
  return aa && bb ? ab / Math.sqrt(aa * bb) : 0;
}

/** The drink's two leading tastes, for "a fresh and sour glass". */
export function leading(c: Cocktail): [Flavor, Flavor] {
  const p = analyse(c.parts, c.method).profile;
  const [a, b] = [...FLAVORS].sort((x, y) => p[y] - p[x]);
  return [a, b];
}

export interface Reading {
  drink: Cocktail;
  /** the next two: what the other cards held */
  others: Cocktail[];
  opener: L;
  line: L;
}

/**
 * Read the cards. `list` is every recipe the visitor can open (allCocktails); their own creations
 * and a season's drinks out of season are left out, and a hot drink comes up only on a warm evening.
 * With 0% on, the alcohol-free originals come forward (the card shows any drink's 0% version);
 * without it they step back a little, or their light shape would win every fresh evening.
 */
export function readFortune(list: Cocktail[], answers: string[], world: WorldId, season?: SeasonId, zero = false): Reading | null {
  const chosen = answers.map((id, q) => optionOf(q, id));
  if (chosen.length !== QUESTIONS.length || chosen.some((o) => !o)) return null;
  const want = Object.fromEntries(FLAVORS.map((f) => [f, 0])) as Record<Flavor, number>;
  const moods = new Set<Mood>();
  let warm = false;
  for (const o of chosen as FalOption[]) {
    for (const f of FLAVORS) want[f] += o.w[f] ?? 0;
    o.moods?.forEach((m) => moods.add(m));
    warm ||= !!o.warm;
  }
  const key = answers.join(".");
  const scored = list
    .filter((c) => !c.author && (!c.season || c.season === season))
    .map((c) => {
      const p = analyse(c.parts, c.method).profile;
      let score = alike(want, p);
      score += 0.07 * Math.min(2, c.moods.filter((m) => moods.has(m)).length);
      if (isHot(c)) score += warm ? 0.12 : -1;
      if (isZeroCocktail(c)) score += zero ? 0.12 : -0.15;
      if (c.world === world) score += 0.04;
      score += 0.12 * salt(`${key}:${c.id}`);
      return { c, score };
    })
    .sort((a, b) => b.score - a.score);
  if (!scored.length) return null;
  const drink = scored[0].c;
  return {
    drink,
    others: scored.slice(1, 3).map((s) => s.c),
    opener: OPENER[world],
    line: LINE[leading(drink)[0]],
  };
}
