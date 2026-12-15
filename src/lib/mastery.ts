/**
 * Ustalık Yolu (the Mastery Path, roadmap 1.5): the passport turned into a course. Six lessons,
 * one per family (ROOTS), three drinks each, in the order a bartender learns them: the first
 * cocktail, stirred drinks with wine, sours, liqueur for sugar, long drinks, texture. A drink is
 * stamped when the visitor makes it and writes it in the Palate Journal as "made" (1.4), either
 * version (0% counts: the lesson is the technique). Eighteen stamps make the "Usta" card.
 *
 * Stamps are kept in prefs.mastery (drink id → the journal entry's day), so deleting an entry
 * later does not take a stamp back; `cleanMastery` also stamps the "made" entries written before
 * this existed. Pure: tested in tests/mastery.test.mjs.
 */
import { ROOTS } from "@/core/data/cocktails";
import type { L, Root } from "@/core/types";
import type { JournalEntry } from "@/lib/palate";

const l = (tr: string, en: string): L => ({ tr, en });

export interface LessonDrink {
  id: string;
  learn: L; // what this drink teaches, one line
}
export interface Lesson {
  root: Root;
  title: L; // the lesson's own name ("The first cocktail")
  skill: L; // what the hands learn
  text: L; // the lesson, two or three sentences
  rule: L; // the measure to remember
  drinks: LessonDrink[];
}

export const LESSONS: Lesson[] = [
  {
    root: "oldfashioned",
    title: l("İlk kokteyl", "The first cocktail"),
    skill: l("Karıştırmak, sulandırmak, kabuk yağı", "Stirring, dilution, peel oil"),
    text: l(
      "1806'da bir gazete kokteyli böyle tanımladı: içki, şeker, su ve bitter. Su buzdan gelir: buzla karıştırdıkça içki hem soğur hem yumuşar. Sonda portakal kabuğunu bardağın üstünde sık, yağı içkiye düşsün.",
      "In 1806 a newspaper defined the cocktail: spirit, sugar, water and bitters. The water comes from the ice: stirring chills the drink and softens it. Finish by twisting an orange peel over the glass so its oils fall on the drink.",
    ),
    rule: l("60 ml içki · 7,5 ml şurup · 2 dash bitter", "60 ml spirit · 7.5 ml syrup · 2 dashes bitters"),
    drinks: [
      { id: "old-fashioned", learn: l("Çerçevenin kendisi: şeker, bitter, buz ve kabuk.", "The frame itself: sugar, bitters, ice and peel.") },
      { id: "sazerac", learn: l("Birkaç ml absint ve buzsuz soğuk bardak: birkaç damla bütün kokuyu değiştirir.", "A few ml of absinthe and a cold glass without ice: a few drops change the whole scent.") },
      { id: "antep-old-fashioned", learn: l("Şekerin bir kısmını antep fıstığı likörü üstlenir: likör hem tatlandırır hem tat katar.", "Pistachio liqueur takes over part of the sugar: a liqueur sweetens and flavours at once.") },
    ],
  },
  {
    root: "martini",
    title: l("Şarapla yumuşatmak", "Softened with wine"),
    skill: l("Uzun karıştırma, soğuk bardak, oran", "A long stir, a cold glass, proportion"),
    text: l(
      "Bu ailede ekşi yok: içkiyi aromatik bir şarap, vermut yumuşatır. Bu içkiler berrak kalmalı; çalkalanmaz, 30 saniye karıştırılır ve soğuk bardağa süzülür. Vermutun payı içkinin karakterini belirler.",
      "There is no sour here: an aromatised wine, vermouth, softens the spirit. These drinks must stay clear, so they are stirred for 30 seconds, never shaken, and strained into a cold glass. How much vermouth decides the drink's character.",
    ),
    rule: l("Kuru 6'ya 1 · Manhattan 2'ye 1 · Negroni 1:1:1", "Dry 6 to 1 · Manhattan 2 to 1 · Negroni 1:1:1"),
    drinks: [
      { id: "martini", learn: l("Az vermut, çok soğuk: kuru Martini'nin ölçüsü 6'ya 1.", "Little vermouth, very cold: the dry Martini's measure is 6 to 1.") },
      { id: "manhattan", learn: l("Viskiye tatlı vermut, 2'ye 1; bitter ikisini birbirine bağlar.", "Sweet vermouth with whiskey, 2 to 1; bitters tie the two together.") },
      { id: "negroni", learn: l("Üç eşit parça: acıyı tatlı dengeler.", "Three equal parts: the bitter held by the sweet.") },
    ],
  },
  {
    root: "daiquiri",
    title: l("Ekşinin dengesi", "The balance of sour"),
    skill: l("Sert çalkalama, ölçü, köpük", "A hard shake, exact measures, foam"),
    text: l(
      "Ekşi aile her şeyin temeli: içki, limon ya da misket limonu, şeker. Oran 60'a 22'ye 22 civarında; birkaç ml tadı değiştirir, o yüzden jigger'la ölç. Buzla 12 saniye sert çalkala: içki hem soğur hem havalanır.",
      "The sour family underlies everything: spirit, lemon or lime, sugar. The ratio is about 60 to 22 to 22; a few ml change the taste, so measure with a jigger. Shake hard on ice for 12 seconds: the drink chills and takes in air.",
    ),
    rule: l("60 ml içki · 22 ml ekşi · 22 ml şurup", "60 ml spirit · 22 ml sour · 22 ml syrup"),
    drinks: [
      { id: "daiquiri", learn: l("Saf çerçeve: rom, misket limonu, şeker. Bir yudum al, dengeyi ezberle.", "The pure frame: rum, lime, sugar. Take a sip and remember the balance.") },
      { id: "gimlet", learn: l("Aynı çerçeve, cinle: içki değişince denge nereye kayıyor?", "The same frame with gin: where does the balance move when the spirit changes?") },
      { id: "whiskey-sour", learn: l("Yumurta akı ve önce buzsuz çalkalama: kadife gibi bir köpük.", "Egg white and a dry shake first, without ice: a velvet foam.") },
    ],
  },
  {
    root: "sidecar",
    title: l("Şekerin yerine likör", "Liqueur for sugar"),
    skill: l("Likörle tatlandırmak, bardak kenarı", "Sweetening with liqueur, the rim"),
    text: l(
      "Sidecar ailesi ekşilerin akrabası: şurubun yerini portakal likörü gibi bir likör alır. Likör hem tatlandırır hem koku verir ama şuruptan az tatlıdır, oranlar buna göre kayar. Margarita'nın tuzlu kenarı da bu derste.",
      "The Sidecar family is a cousin of the sours: a liqueur, such as orange liqueur, takes the syrup's place. It sweetens and adds scent but is less sweet than syrup, so the proportions shift. The Margarita's salt rim is in this lesson too.",
    ),
    rule: l("50 ml içki · 20 ml likör · 20 ml ekşi", "50 ml spirit · 20 ml liqueur · 20 ml sour"),
    drinks: [
      { id: "sidecar", learn: l("Konyak, portakal likörü, limon: şurupsuz bir ekşi.", "Cognac, orange liqueur, lemon: a sour without syrup.") },
      { id: "margarita", learn: l("Bardağın yarısına tuz: her yudumda seçim senin.", "Salt on half the rim: every sip, your choice.") },
      { id: "last-word", learn: l("Dört eşit parça: güçlü bir bitki likörünü ekşi nasıl dengeler?", "Four equal parts: how sour tames a strong herbal liqueur.") },
    ],
  },
  {
    root: "highball",
    title: l("Boy ve kabarcık", "Length and bubbles"),
    skill: l("Bardakta kurmak, kabarcığı korumak", "Building in the glass, keeping the bubbles"),
    text: l(
      "Uzun içkilerde ustalık kabarcığı korumaktır. Bardağı buzla doldur, soğuk soda en son gelsin, bir kez nazikçe karıştır. Buz ne kadar çoksa içki o kadar yavaş sulanır.",
      "Mastery in long drinks is keeping the bubbles. Fill the glass with ice, add cold soda last and stir once, gently. The more ice, the slower the drink waters down.",
    ),
    rule: l("Bardak dolusu buz · soda en son", "A glass full of ice · soda last"),
    drinks: [
      { id: "americano", learn: l("Bardakta kur: Campari, vermut, buz, soda.", "Built in the glass: Campari, vermouth, ice, soda.") },
      { id: "tom-collins", learn: l("Önce ekşiyi çalkala, sonra sodayla uzat.", "Shake the sour first, then lengthen it with soda.") },
      { id: "mojito", learn: l("Naneyi ezme, bastır: yırtılan yaprak acılaşır.", "Press the mint, don't crush it: torn leaves turn bitter.") },
    ],
  },
  {
    root: "flip",
    title: l("Doku", "Texture"),
    skill: l("Köpük, krema, blender", "Foam, cream, the blender"),
    text: l(
      "Bazı içkileri tadı kadar dokusu tanımlar: kahvenin köpüğü, hindistan cevizinin kreması. Sert çalkalama hava katar, blender buzu içkinin içine yedirir. Son ders öğrendiğin her şeyi kullanır.",
      "Some drinks are defined by texture as much as taste: coffee's crema, coconut's cream. A hard shake whips in air; a blender folds the ice into the drink. The last lesson uses everything you have learnt.",
    ),
    rule: l("Sert çalkala · blender 15 saniye", "Shake hard · blend for 15 seconds"),
    drinks: [
      { id: "espresso-martini", learn: l("Taze espresso ve sert çalkalama: üstünde üç çekirdekli bir köpük.", "Fresh espresso and a hard shake: a crema with three beans on top.") },
      { id: "pina-colada", learn: l("Blender: ananas, hindistan cevizi, kırık buz, pürüzsüz.", "The blender: pineapple, coconut, crushed ice, smooth.") },
      { id: "painkiller", learn: l("Meyve suları ve krema çalkalanır; üstüne taze rendelenmiş muskat.", "Juices and cream shaken; fresh nutmeg grated on top.") },
    ],
  },
];

export const TOTAL = LESSONS.reduce((n, x) => n + x.drinks.length, 0);
export const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

/** The family a lesson teaches (name, formula) from ROOTS. */
export const familyOf = (lesson: Lesson) => ROOTS.find((r) => r.id === lesson.root)!;

/** Which lesson a drink belongs to, and its place in it. */
export function lessonOf(id: string): { lesson: number; index: number } | null {
  for (let i = 0; i < LESSONS.length; i++) {
    const k = LESSONS[i].drinks.findIndex((d) => d.id === id);
    if (k >= 0) return { lesson: i, index: k };
  }
  return null;
}

export type Mastery = Record<string, string>; // drink id → the day it was stamped (YYYY-MM-DD)

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Stamps from storage, checked: only lesson drinks with a real day. The journal's "made"
 * entries (written before the path existed, or kept elsewhere) are stamped too, on their day.
 */
export function cleanMastery(x: unknown, journal: JournalEntry[] = []): Mastery {
  const out: Mastery = {};
  if (x && typeof x === "object" && !Array.isArray(x)) {
    for (const [id, d] of Object.entries(x as Record<string, unknown>)) {
      if (lessonOf(id) && typeof d === "string" && DAY.test(d)) out[id] = d;
    }
  }
  for (const e of journal) {
    if (e.kind !== "made" || !lessonOf(e.drink)) continue;
    if (!out[e.drink] || e.date < out[e.drink]) out[e.drink] = e.date;
  }
  return out;
}

export interface LessonState {
  lesson: Lesson;
  n: number; // 0-based
  got: number; // drinks stamped
  done: boolean;
  open: boolean; // the first lesson not done yet, where the path is now
}

/** Where the visitor stands: every lesson, how far, and which one is next. */
export function pathOf(m: Mastery): { lessons: LessonState[]; got: number; master: boolean; next: { lesson: number; drink: string } | null } {
  let nextSet = false;
  let next: { lesson: number; drink: string } | null = null;
  const lessons = LESSONS.map((lesson, n) => {
    const got = lesson.drinks.filter((d) => m[d.id]).length;
    const done = got === lesson.drinks.length;
    const open = !done && !nextSet;
    if (open) {
      nextSet = true;
      next = { lesson: n, drink: lesson.drinks.find((d) => !m[d.id])!.id };
    }
    return { lesson, n, got, done, open };
  });
  const got = lessons.reduce((s, x) => s + x.got, 0);
  return { lessons, got, master: got === TOTAL, next };
}

/** The day the card was earned: the last of the eighteen stamps. */
export const masterDay = (m: Mastery) => {
  const days = LESSONS.flatMap((x) => x.drinks.map((d) => m[d.id]));
  return days.every(Boolean) ? days.sort().at(-1)! : null;
};

export interface NewStamp {
  drink: string;
  lesson: number;
  got: number; // stamps in this lesson, this one included
  lessonDone: boolean;
  master: boolean;
}

/** What saving this journal entry stamps, if anything: a lesson drink, made, not stamped yet. */
export function stampFor(m: Mastery, e: JournalEntry): NewStamp | null {
  if (e.kind !== "made" || m[e.drink]) return null;
  const at = lessonOf(e.drink);
  if (!at) return null;
  const after = { ...m, [e.drink]: e.date };
  const got = LESSONS[at.lesson].drinks.filter((d) => after[d.id]).length;
  return { drink: e.drink, lesson: at.lesson, got, lessonDone: got === LESSONS[at.lesson].drinks.length, master: pathOf(after).master };
}
