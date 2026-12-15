/**
 * New Year's Eve, beyond the menu: the calendar's 31 doors (/takvim), the countdown to midnight
 * and the moment the fireworks go up. Pure: the clock is always passed in, so the server never
 * guesses the visitor's date and the tests can stand on any day of the year.
 */
import type { L } from "@/core/types";

const l = (tr: string, en: string): L => ({ tr, en });

/** What is behind a door: a drink to make tonight, a host's tip, or how one corner of the world sees the year out. */
export type Door =
  | { n: number; kind: "drink"; id: string; note: L }
  | { n: number; kind: "tip"; title: L; text: L; href?: string }
  | { n: number; kind: "custom"; place: L; text: L };

export const DOORS: Door[] = [
  { n: 1, kind: "drink", id: "nar-royale", note: l("Aralık açılıyor. İlk kadeh nardan: tanesi bol, yılı bereketli olsun.", "December opens. The first glass is pomegranate: plenty of seeds, a year of plenty.") },
  { n: 2, kind: "tip", title: l("Köpüklüyü 20 dakikada soğut", "Chill the bubbles in 20 minutes"), text: l("Şişeyi buz ve su dolu bir kovaya, bir avuç tuzla koy. Sadece buzdan dört kat hızlı soğur; dondurucuda unutulan şişe ise patlayabilir.", "Put the bottle in a bucket of ice and water with a handful of salt. It chills four times faster than ice alone; a bottle forgotten in the freezer can burst.") },
  { n: 3, kind: "drink", id: "glogg", note: l("Kuzeyde Aralık karanlıktır; ocakta glögg, pencerede mum.", "Up north, December is dark: glögg on the stove, a candle in the window.") },
  { n: 4, kind: "tip", title: l("Buzu hesapla", "Count the ice"), text: l("Misafir başına bir kilo buz say: yarısı kadehe, yarısı şişeleri soğutmaya. Yılbaşı gecesi buz hiç fazla gelmez, ilk biten şey odur.", "Count a kilo of ice per guest: half for the glasses, half to chill the bottles. On New Year's Eve there is never too much ice; it is the first thing to run out.") },
  { n: 5, kind: "drink", id: "tarcinli-elma", note: l("Alkolsüz bir kapı: tarçın, elma ve sıcak bir kupa. Herkes için.", "An alcohol-free door: cinnamon, apple and a warm mug. For everyone.") },
  { n: 6, kind: "custom", place: l("Anadolu", "Anatolia"), text: l("Yeni yılın ilk dakikalarında eşikte bir nar kırılır: taneleri ne kadar uzağa saçılırsa yıl o kadar bereketli gelir.", "In the first minutes of the year a pomegranate is broken on the threshold: the further its seeds scatter, the richer the year.") },
  { n: 7, kind: "drink", id: "french-75", note: l("Cin, limon ve köpük: kutlamanın en zarif sesi.", "Gin, lemon and bubbles: the most elegant sound a celebration makes.") },
  { n: 8, kind: "tip", title: l("Kabukları bir gün önce soy", "Peel the twists a day ahead"), text: l("Portakal ve limon kabuklarını bir gün önce soy, nemli kâğıt havluya sarıp buzdolabına koy. Kokusunu korur, gece bıçakla uğraşmazsın.", "Peel orange and lemon twists the day before, wrap them in damp kitchen paper and keep them cold. They keep their scent, and on the night you put the knife away.") },
  { n: 9, kind: "drink", id: "sicak-sarap", note: l("Kaynatma, sadece buğusu çıksın: alkol de baharat da yerinde kalır.", "Never let it boil, only steam: the alcohol and the spice both stay put.") },
  { n: 10, kind: "custom", place: l("Japonya", "Japan"), text: l("Ōmisoka gecesi tapınak çanı 108 kez çalar, her biri insanın bir zaafı için. Yıl, uzun ömrün simgesi toshikoshi soba ile uğurlanır.", "On Ōmisoka the temple bell rings 108 times, once for each human failing. The year is seen out with toshikoshi soba, the noodles of long life.") },
  { n: 11, kind: "drink", id: "espresso-martini", note: l("Gece uzun olacak. Kahveyi tazele, iyi çalkala: köpük üç çekirdeği taşımalı.", "It will be a long night. Fresh coffee, a hard shake: the foam should hold three beans.") },
  { n: 12, kind: "tip", title: l("Karıştırılanları şişele", "Bottle the stirred drinks"), text: l("Negroni ve Manhattan gibi karıştırılan kokteylleri önceden şişele; eriyecek buzun suyunu da ekle, dondurucuda beklet. Gece sadece dök.", "Batch stirred drinks such as the Negroni and the Manhattan ahead of time, with the water the ice would have given, and keep them in the freezer. On the night you only pour."), href: "/party" },
  { n: 13, kind: "drink", id: "mandalina-gazozu", note: l("Mandalina kokusu Aralık'ın kokusudur; bu kadeh araba kullanacaklara ve çocuklara.", "Mandarin is the scent of December; this one is for the drivers and the children.") },
  { n: 14, kind: "custom", place: l("İtalya", "Italy"), text: l("Capodanno'da şans için kırmızı giyilir, gece yarısı mercimek yenir: her tane bir bozuk para, yıl bolluk getirsin diye.", "At Capodanno Italians wear red for luck and eat lentils at midnight: every lentil a coin, so the year brings plenty.") },
  { n: 15, kind: "drink", id: "kir-royal", note: l("İki malzeme, bir köpük: misafir kapıdayken yapılan en şık kadeh.", "Two ingredients, one sparkle: the smartest glass you can make with guests at the door.") },
  { n: 16, kind: "tip", title: l("Kadehleri buharla parlat", "Polish the glasses with steam"), text: l("Kadehi bir kase sıcak suyun buharında tut, mikrofiber bezle sil. Leke ve tüy kalmaz; köpük ince bir kadehte daha uzun yaşar.", "Hold each glass over a bowl of hot water, then wipe it with a microfibre cloth. No spots, no lint; bubbles live longer in a clean glass.") },
  { n: 17, kind: "drink", id: "cayli-toddy", note: l("Demli çay, bal ve limon: soğuk bir akşamın en Anadolulu sıcağı.", "Strong tea, honey and lemon: the most Anatolian warmth for a cold evening.") },
  { n: 18, kind: "custom", place: l("Rusya", "Russia"), text: l("Novy God'da dilek bir kâğıda yazılır, yakılır, külü şampanyaya atılır ve Kremlin saatinin on iki vuruşu bitmeden içilir.", "At Novy God a wish is written on paper, burnt, its ash dropped into the champagne and drunk before the Kremlin clock finishes striking twelve.") },
  { n: 19, kind: "drink", id: "champagne-cocktail", note: l("Şeker küpü, birkaç damla bitter ve yükselen kabarcıklar: 1860'lardan beri kutlamanın kadehi.", "A sugar cube, a few dashes of bitters and the rising bead: the celebration's glass since the 1860s.") },
  { n: 20, kind: "tip", title: l("Mantarı değil şişeyi çevir", "Turn the bottle, not the cork"), text: l("Şişeyi 45 derece tut, mantarı avucunda sabit tutup şişeyi çevir. Duyulan ses bir patlama değil, bir iç çekiş olmalı; köpük taşmaz.", "Hold the bottle at 45 degrees, keep the cork still in your palm and turn the bottle. It should sigh, not pop, and nothing foams over.") },
  { n: 21, kind: "drink", id: "kis-isiltisi", note: l("En uzun gece. Alkolsüz bir ışıltı, karanlığa karşı.", "The longest night. An alcohol-free sparkle against the dark.") },
  { n: 22, kind: "custom", place: l("İskoçya", "Scotland"), text: l("Hogmanay'de gece yarısından sonra eşiği ilk geçen kişi yılın şansını getirir; elinde kömür, tuz ve bir kadeh viskiyle gelmesi beklenir. Sonra herkes el ele 'Auld Lang Syne' söyler.", "At Hogmanay the first to cross the threshold after midnight brings the year's luck, ideally carrying coal, salt and a dram of whisky. Then everyone joins hands for 'Auld Lang Syne'.") },
  { n: 23, kind: "drink", id: "buyuk-ikramiye", note: l("Piyango gecesi bilet sende, kadeh bizde. Çıkmazsa bile bu çıktı.", "The lottery ticket is yours, the glass is ours. Even if yours doesn't win, this one does.") },
  { n: 24, kind: "tip", title: l("Her kadehe bir lokma", "A bite for every glass"), text: l("Her içki için iki tuzlu lokma say: zeytin, kavrulmuş badem, peynir. Aç karnına alkol daha çabuk çarpar; iyi bir ev sahibi masayı boş bırakmaz.", "Count two salty bites per drink: olives, roasted almonds, cheese. Alcohol on an empty stomach hits faster; a good host never leaves the table bare.") },
  { n: 25, kind: "drink", id: "kar-tanesi", note: l("Beyaz, kadifemsi ve soğuk: pencerede yağanın kadehtekisi.", "White, velvety and cold: what is falling outside, in a glass.") },
  { n: 26, kind: "custom", place: l("Pasifik", "The Pacific"), text: l("Yeni yılı dünyada ilk Kiribati'nin Kiritimati adası görür; Türkiye'den on bir saat önce. Lagünde ilk kadeh onlarındır.", "The first place on Earth to see the new year is Kiritimati in Kiribati, eleven hours before Turkey. The lagoon raises the first glass.") },
  { n: 27, kind: "drink", id: "lingon-fizz", note: l("Kuzeyin kırmızı yemişi, buz ve köpük: alkolsüz, ama en az şampanya kadar parlak.", "The red berry of the north, ice and fizz: alcohol-free, and every bit as bright as champagne.") },
  { n: 28, kind: "tip", title: l("Su ve anahtarlar", "Water and keys"), text: l("Her kadehin yanına bir bardak su koy. Ve kimse direksiyona geçmesin: araba anahtarlarını kapıda bir kasede topla, alkolsüz kadehler de menüde olsun.", "Put a glass of water beside every drink. And nobody drives: collect the car keys in a bowl at the door, and keep the alcohol-free glasses on the menu.") },
  { n: 29, kind: "drink", id: "aurora", note: l("Havai fişeklerden önce gökyüzü: kuzey ışıkları bir kadehte.", "The sky before the fireworks: the northern lights in a glass.") },
  { n: 30, kind: "tip", title: l("Listeyi planlayıcı çıkarsın", "Let the planner write the list"), text: l("Misafir sayısını ve menüyü gir; şişeleri, meyveyi, buzu ve gecenin saat saat planını parti planlayıcısı senin yerine çıkarır.", "Enter the guests and the menu; the party planner writes out the bottles, the fruit, the ice and the night hour by hour."), href: "/party" },
  { n: 31, kind: "drink", id: "geri-sayim", note: l("Gece yarısı kadehi. On, dokuz, sekiz… Yeni yılın ilk yudumu senin.", "The midnight glass. Ten, nine, eight… The new year's first sip is yours.") },
];

const MS_DAY = 86_400_000;

/** The midnight this New Year's season counts down to: 1 January of the year after December, or of this year on 1 January. */
export function newYearMoment(now: Date): Date {
  const y = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
  return new Date(y, 0, 1, 0, 0, 0, 0);
}

/** Time left to midnight, split for the clock; `ms` 0 once it has struck (all of 1 January). */
export function untilNewYear(now: Date): { ms: number; days: number; hours: number; minutes: number; seconds: number } {
  const ms = Math.max(0, newYearMoment(now).getTime() - now.getTime());
  const s = Math.floor(ms / 1000);
  return { ms, days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

/** Is it 1 January (the night has turned)? */
export const isNewYearDay = (now: Date) => now.getMonth() === 0 && now.getDate() === 1;

/**
 * Can this door be opened today? In December, the doors up to today's date; on 1 January, all of them.
 * Any other day, none (the calendar waits for next December).
 */
export function doorOpen(n: number, now: Date): boolean {
  if (isNewYearDay(now)) return true;
  return now.getMonth() === 11 && n <= now.getDate();
}

/** Today's door (1–31) in December, 31 on New Year's Day, else null. */
export function todaysDoor(now: Date): number | null {
  if (isNewYearDay(now)) return 31;
  return now.getMonth() === 11 ? now.getDate() : null;
}

/** The calendar's key in prefs.advent: the year it counts down to ("2027"). */
export const adventKey = (now: Date) => String(newYearMoment(now).getFullYear());

/** Days until a door opens (0 if open). */
export function daysToDoor(n: number, now: Date): number {
  if (doorOpen(n, now)) return 0;
  const y = now.getMonth() === 11 ? now.getFullYear() : now.getFullYear() - (isNewYearDay(now) ? 1 : 0);
  const open = new Date(now.getMonth() === 11 ? y : now.getFullYear(), 11, n);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(1, Math.round((open.getTime() - today.getTime()) / MS_DAY));
}

/**
 * Snowflakes for every world while the season is on: drawn on the server, so their places come
 * from their index (no Math.random while rendering). x in %, size in px, fall time and delay in s.
 */
export const FLAKES = Array.from({ length: 42 }, (_, i) => {
  const h = (k: number) => ((i * 9301 + k * 49297) % 233280) / 233280;
  return {
    x: Math.round(h(1) * 1000) / 10,
    size: 2 + Math.round(h(2) * 40) / 10,
    fall: 11 + Math.round(h(3) * 120) / 10,
    delay: -Math.round(h(4) * 200) / 10,
    sway: Math.round((h(5) * 60 - 30) * 10) / 10,
    o: 0.35 + Math.round(h(6) * 50) / 100,
  };
});

/** The sender's name as it may ride in a link: letters, spaces, a few marks, at most 32 characters. */
export function cleanName(s: string | null | undefined): string {
  return (s ?? "")
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N} .'’-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 32);
}

/** The path of a New Year card page: the recipe's share code and the sender's name. */
export const cardPath = (code: string, from: string) => `/kart/${code}${cleanName(from) ? `?ad=${encodeURIComponent(cleanName(from))}` : ""}`;
