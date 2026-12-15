/**
 * Seasons: a layer laid over every world for a few weeks, not a world of its own.
 * A season brings its decoration (SeasonLayer, "SEASONS" in globals.css), a menu of
 * 8–12 drinks (src/core/data/seasonDrinks.ts, `season` on the cocktail), the host's line
 * in each world, a poster and a badge kept for the Journal (prefs.badges).
 *
 * The visitor's local date picks the season, written to <html data-season> before
 * first paint. `?mevsim=<id>` (or `?season=<id>`) previews a season out of its dates
 * for this tab; `?mevsim=yok` turns it off.
 */
import type { L, SeasonId, WorldId } from "@/core/types";

export interface Season {
  id: SeasonId;
  name: L;
  /** first and last day, [month 1–12, day]; a window may run over New Year */
  from: [number, number];
  to: [number, number];
  tagline: L;
  intro: L;
  /** the host's line in each world, on the home page and the season's page */
  host: Record<WorldId, L>;
  /** what earns the badge */
  task: L;
  /** Sakura's menu heads sections in kanji */
  ja: string;
}

const l = (tr: string, en: string): L => ({ tr, en });

export const SEASONS: Season[] = [
  {
    id: "yilbasi",
    name: l("Yılbaşı", "New Year's Eve"),
    from: [12, 1],
    to: [1, 1],
    tagline: l("Yılın son gecesi, dokuz barda birden", "The last night of the year, in nine bars at once"),
    intro: l(
      "Her dünya yılın son gecesini kendi bildiği gibi kutlar; masada değişmeyen tek şey kalkan kadehlerdir. Aralık boyunca dokuz barın ortak menüsü: köpüklüler, sıcak içkiler, gece yarısına bir son kadeh ve araba kullananlara, çocuklara, Ocak'ı sıfırla açacaklara üç alkolsüz tarif.",
      "Every world sees the year out in its own way; the one thing that never changes is the raised glass. All December, the nine bars share one menu: sparkling drinks, hot drinks, a last glass for midnight, and three alcohol-free recipes for drivers, children and anyone starting January at zero.",
    ),
    host: {
      maison: l("Yılın son gecesi Le Grand Bar'da: kristaller parlatıldı, şampanya buzda. Gece yarısı kadehinizi ben doldururum.", "The last night of the year at Le Grand Bar: the crystal is polished, the champagne on ice. At midnight, I shall fill your glass myself."),
      anatolia: l("Sofrada nar ve mandalina, radyoda piyango çekilişi. Yeni yıl bereketli gelsin; narı eşikte kırmayı unutmayın.", "Pomegranates and mandarins on the table, the lottery draw on the radio. May the new year come with plenty; don't forget to break a pomegranate on the threshold."),
      cosmos: l("Gezegen güneşin çevresindeki turunu bir kez daha tamamlıyor. Geri sayım başladı, kaptan: on, dokuz, sekiz…", "The planet is completing another lap of the sun. The countdown has begun, captain: ten, nine, eight…"),
      jazz: l("Orkestra 'Auld Lang Syne'ı gece yarısına sakladı; konfetiler tavanda bekliyor. Bu gece kapı kimseye kapanmıyor.", "The band has saved 'Auld Lang Syne' for midnight; the confetti is waiting in the rafters. Tonight the door is shut on no one."),
      sakura: l("Ōmisoka, yılın son gecesi. Tapınak çanı yüz sekiz kez çalacak; ilk sake yeni yılın ilk ışığına.", "Ōmisoka, the last night of the year. The temple bell will ring a hundred and eight times; the first sake is for the new year's first light."),
      alchemist: l("Eski yıl damıtıldı, tortusu imbikte kaldı. Gece yarısı kazan yeni yılın iksiri için ısınıyor.", "The old year has been distilled; its dregs remain in the alembic. At midnight the cauldron warms for the new year's elixir."),
      tiki: l("Pasifik yeni yılı herkesten önce görür. Meşaleler yandı, hindistan cevizleri soğudu; gece yarısı lagünde ilk biz kutlarız.", "The Pacific sees the new year before anyone else. The torches are lit, the coconuts chilled; at midnight the lagoon celebrates first."),
      boreal: l("Kutup gecesi uzun, ama bu gece hiç bitmesin. Ladin dalları kapıda, glögg ocakta; aurora havai fişeklerden önce geldi.", "The polar night is long, and tonight let it never end. Spruce at the door, glögg on the stove; the aurora arrived before the fireworks."),
      riviera: l("Capodanno: İtalyanlar şans için kırmızı giyer, gece yarısı mercimek yer. Mahzenden en iyi köpüklüyü çıkardık.", "Capodanno: Italians wear red for luck and eat lentils at midnight. We have brought the best sparkling up from the cellar."),
    },
    task: l("Yılbaşı menüsünden bir içkiyi koleksiyonuna ekle; bu yılın rozeti senin olsun.", "Add a drink from the New Year menu to your collection, and this year's badge is yours."),
    ja: "正月",
  },
];

export const seasonById = (id: string | null | undefined): Season | undefined => SEASONS.find((s) => s.id === id);

const md = (m: number, d: number) => m * 100 + d;

/** Is this date inside the season's window? (local date; windows may cross New Year) */
export function inSeason(s: Season, d: Date): boolean {
  const today = md(d.getMonth() + 1, d.getDate());
  const from = md(...s.from);
  const to = md(...s.to);
  return from <= to ? today >= from && today <= to : today >= from || today <= to;
}

/** The season on this date, if any. */
export const seasonOn = (d = new Date()): Season | undefined => SEASONS.find((s) => inSeason(s, d));

/**
 * The season for this visitor, decided as SEASON_BOOT decides it: a preview from ?mevsim=
 * (kept in sessionStorage; "yok" or "off" for none, an unknown id is ignored), else their own date.
 */
export function seasonHere(d: Date, preview: string | null | undefined): Season | undefined {
  if (preview === "yok" || preview === "off") return undefined;
  return seasonById(preview) ?? seasonOn(d);
}

/** The year a season belongs to: for one that ends in January, the year it ends in (Yılbaşı 2027 runs Dec 2026 – Jan 1 2027). */
export function seasonYear(s: Season, d = new Date()): number {
  const crosses = md(...s.from) > md(...s.to);
  return crosses && d.getMonth() + 1 >= s.from[0] ? d.getFullYear() + 1 : d.getFullYear();
}

/** The badge's key in prefs.badges, e.g. "yilbasi-2027". */
export const badgeKey = (s: Season, d = new Date()) => `${s.id}-${seasonYear(s, d)}`;

/** Whole days until the season's last day (0 on the last day). */
export function daysToEnd(s: Season, d = new Date()): number {
  const today = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const end = new Date(seasonYear(s, d), s.to[0] - 1, s.to[1]);
  return Math.max(0, Math.round((end.getTime() - today.getTime()) / 86_400_000));
}

/** Days until a season next opens (0 while it is on). */
export function daysToStart(s: Season, d = new Date()): number {
  if (inSeason(s, d)) return 0;
  const today = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const start = new Date(d.getFullYear(), s.from[0] - 1, s.from[1]);
  if (start < today) start.setFullYear(start.getFullYear() + 1);
  return Math.round((start.getTime() - today.getTime()) / 86_400_000);
}

/**
 * Inline in the boot script (layout.tsx), before first paint: the same windows as
 * inSeason, and the preview override (?mevsim=) kept in sessionStorage for the tab.
 * Expects `h` = document.documentElement.
 */
export const SEASON_BOOT = `var W=${JSON.stringify(SEASONS.map((s) => [s.id, md(...s.from), md(...s.to)]))},n=new Date(),t=(n.getMonth()+1)*100+n.getDate(),z="",o="",p="";try{var q=new URLSearchParams(location.search);o=q.get("mevsim")||q.get("season")||"";if(o)sessionStorage.setItem("garnish:season",o);o=sessionStorage.getItem("garnish:season")||""}catch(e){}for(var i=0;i<W.length;i++){var a=W[i][1],b=W[i][2];if(a<=b?t>=a&&t<=b:t>=a||t<=b)z=W[i][0];if(o===W[i][0])p=o}if(o)z=o==="yok"||o==="off"?"":p||z;if(z)h.dataset.season=z;else delete h.dataset.season;`;
