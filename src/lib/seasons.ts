/**
 * Seasons: a layer laid over every world for a few weeks, not a world of its own.
 * A season brings its decoration (SeasonLayer, "SEASONS" in globals.css), a menu of
 * 8–12 drinks (src/core/data/seasonDrinks.ts, `season` on the cocktail), the host's line
 * in each world, flowers on the bar, a card to send and a badge kept for the Journal (prefs.badges).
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
  /** the three drinks set on the bar on the season's page (the first in front); the season's flowers stand behind them */
  trio: [string, string, string];
  /** the card sent to a friend (/kart/…): `big` under the title is the new year where there is none; {name} = who sends it */
  card: { drink: string; send: L; sub: L; title: L; big?: L; from: L; anon: L; line: L };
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
    trio: ["kar-tanesi", "nar-royale", "geri-sayim"],
    card: {
      drink: "geri-sayim",
      send: l("Yılbaşı kartı gönder", "Send a New Year card"),
      sub: l("Bir arkadaşına bu dünyanın barından yeni yıla bir kadeh gönder.", "Send a friend a glass for the new year from this world's bar."),
      title: l("Mutlu Yıllar", "Happy New Year"),
      from: l("{name} sana yeni yıl için bir kadeh gönderdi", "{name} has sent you a glass for the new year"),
      anon: l("Biri sana yeni yıl için bir kadeh gönderdi", "Someone has sent you a glass for the new year"),
      line: l("Yeni yıla bir kadeh", "A glass for the new year"),
    },
  },
  {
    id: "ocak",
    name: l("Sıfır Ocak", "Dry January"),
    from: [1, 2],
    to: [1, 31],
    tagline: l("Alkolsüz bir ay, eksiksiz bir bar", "A month without alcohol, a bar with nothing missing"),
    intro: l(
      "Ocak'ta dokuz bar aynı menüyü alkolsüz açar. Buz aynı buz, bardak aynı bardak, özen aynı özen: on içkinin hiçbirinde alkol yok. Barın geri kalanı için 0% modunu açın, bütün tarifler alkolsüz halleriyle gelir.",
      "In January the nine bars open the same menu without alcohol. The ice is the same, the glass is the same, so is the care: none of these ten drinks has alcohol in it. For the rest of the bar, switch 0% mode on and every recipe comes in its alcohol-free version.",
    ),
    host: {
      maison: l("Ocak ayında Le Grand Bar sessizleşir, kristaller sessizleşmez. Alkolsüz Martini'niz de dondurucudan çıkmış kadehte gelir.", "In January Le Grand Bar grows quiet; the crystal does not. Your alcohol-free Martini, too, comes in a glass straight from the freezer."),
      anatolia: l("Sobanın üstünde portakal kabuğu, masada nar. Bu ay sofrada muhabbet demli, kadeh hafif.", "Orange peel on the stove, a pomegranate on the table. This month the talk is well steeped and the glass is light."),
      cosmos: l("Yakıt tankları sıfırlandı, kaptan. Yörünge aynı, manzara daha net.", "Fuel tanks at zero, captain. Same orbit, clearer view."),
      jazz: l("Yasak yıllarında bardak bazen gerçekten çaydı. Bu ay polis gelsin, çekinecek bir şeyimiz yok.", "In the dry years the cup sometimes really did hold tea. Let the police come this month; we have nothing to hide."),
      sakura: l("Ocak, boş bırakılmış yerin güzelliğidir. Kâseyi yarım dolduruyoruz; kalanı kar dolduracak.", "January is the beauty of the space left empty. We fill the bowl halfway; the snow will see to the rest."),
      alchemist: l("Ruhu imbikte bıraktık, geriye esansı kaldı. En zor formül, hiçbir şey eksik değilmiş gibi duran formüldür.", "The spirit stayed in the alembic; the essence came through. The hardest formula is the one that seems to lack nothing."),
      tiki: l("Lagün Ocak'ta da ılık. Rom rafta dinleniyor; hindistan cevizi, misket limonu ve dalga sesi görev başında.", "The lagoon is warm in January too. The rum is resting on its shelf; coconut, lime and the sound of the waves are on duty."),
      boreal: l("Kuzeyde Ocak temiz bir sayfadır: kar yağar, izler kapanır. Çay demli, sauna sıcak, sabah sizin.", "In the North, January is a clean page: snow falls, the tracks close over. The tea is strong, the sauna hot, the morning yours."),
      riviera: l("Bağlar uyuyor, biz de onlara uyduk. Kan portakalının tam mevsimi; kadehte güneşi ondan aldık.", "The vines are asleep and we follow their lead. Blood oranges are at their best; they are where the sun in this glass comes from."),
    },
    task: l("Sıfır Ocak menüsünden bir içkiyi koleksiyonuna ekle; bu yılın rozeti senin olsun.", "Add a drink from the Dry January menu to your collection, and this year's badge is yours."),
    ja: "睦月",
    trio: ["kuru-ocak", "sifir-spritz", "otuz-birinci-gun"],
    card: {
      drink: "otuz-birinci-gun",
      send: l("Alkolsüz bir kadeh gönder", "Send an alcohol-free glass"),
      sub: l("Ocak'ı seninle sıfırla geçiren birine bu dünyanın barından bir kadeh gönder.", "Send a glass from this world's bar to someone spending January at zero with you."),
      title: l("Şerefe, sıfırla", "Cheers, at zero"),
      big: l("31 gün", "31 days"),
      from: l("{name} sana alkolsüz bir kadeh gönderdi", "{name} has sent you an alcohol-free glass"),
      anon: l("Biri sana alkolsüz bir kadeh gönderdi", "Someone has sent you an alcohol-free glass"),
      line: l("Ocak'a alkolsüz bir kadeh", "An alcohol-free glass for January"),
    },
  },
  {
    id: "sevgililer",
    name: l("Sevgililer", "Valentine's"),
    from: [2, 1],
    to: [2, 14],
    tagline: l("Dokuz barda iki kişilik masa", "A table for two in nine bars"),
    intro: l(
      "Şubat'ın ilk iki haftası her tarif iki kadehlik düşünülür. Gül, çilek, vişne ve kakao; köpüklüsü kapı çalınca, karıştırılanı tabaklar kalkınca. Üçü alkolsüz, çünkü ilk buluşmada her söz hatırlanmalı.",
      "For the first two weeks of February every recipe is thought of in twos. Rose, strawberry, cherry and cocoa; the sparkling ones for when the doorbell rings, the stirred ones for after the plates are cleared. Three have no alcohol, since on a first date every word should be remembered.",
    ),
    host: {
      maison: l("Köşedeki masayı size ayırdım; piyano o tarafa biraz daha kısık çalar. Güller sudan yeni çıktı.", "I have kept the corner table for you; the piano plays a little lower on that side. The roses are fresh from the water."),
      anatolia: l("Bizde sevda türküyle söylenir, gül suyuyla ikram edilir. İki istikan koydum, gerisini siz konuşun.", "Here love is sung in a türkü and served with rose water. I have set out two glasses; the rest is for you to say."),
      cosmos: l("İki uydu, tek yörünge. Işıkları kıstım; Dünya'nın doğuşu on iki dakika sonra.", "Two satellites, one orbit. I have dimmed the lights; Earthrise is in twelve minutes."),
      jazz: l("Orkestra bu gece yalnızca yavaş parçalar çalıyor. Kapıda parola aynı, içeride fısıldamak serbest.", "Tonight the band plays only slow numbers. The password at the door is the same; inside, whispering is allowed."),
      sakura: l("Erik dalı ilk çiçeğini Şubat'ta açar; soğukta açtığı için sevilir. İki fincan, bir demlik.", "The plum branch opens its first blossom in February, and is loved for opening in the cold. Two cups, one pot."),
      alchemist: l("Aşk iksirinin formülünü yüzyıllardır arıyoruz. Şimdilik en yakını: gül, limon ve karşınızda oturan.", "We have been after the formula for a love potion for centuries. The nearest so far: rose, lemon and whoever sits across from you."),
      tiki: l("Kulağının arkasına bir çiçek: sol taraf dolu, sağ taraf serbest demek. Meşaleyi ikinizin arasına koydum.", "A flower behind the ear: left means taken, right means free. I have set the torch between the two of you."),
      boreal: l("Dışarısı eksi yirmi; iki kişi bir battaniyeye daha iyi sığar. Aurora bu gece kırmızıya çalıyor.", "It is minus twenty outside; two fit one blanket better. The aurora leans towards red tonight."),
      riviera: l("Limonluğun altındaki küçük masa boş. Mum, zeytin, iki kadeh; dalgalar kendi işine bakar.", "The little table under the lemon trees is free. A candle, olives, two glasses; the waves will mind their own business."),
    },
    task: l("Sevgililer menüsünden bir içkiyi koleksiyonuna ekle; bu yılın rozeti senin olsun.", "Add a drink from the Valentine's menu to your collection, and this year's badge is yours."),
    ja: "恋人の日",
    trio: ["ask-mektubu", "pembe-kopuk", "subat-gecesi"],
    card: {
      drink: "ask-mektubu",
      send: l("Sevdiğine bir kadeh gönder", "Send a glass to someone you love"),
      sub: l("Bu dünyanın barından, altında adınla iki kişilik bir akşamın ilk kadehi.", "The first glass of an evening for two, from this world's bar, signed with your name."),
      title: l("Sevgiyle", "With love"),
      big: l("14 Şubat", "14 February"),
      from: l("{name} sana bir kadeh gönderdi", "{name} has sent you a glass"),
      anon: l("Biri sana bir kadeh gönderdi", "Someone has sent you a glass"),
      line: l("İki kişilik bir akşam için", "For an evening for two"),
    },
  },
];

/** The season a card belongs to: its drink's, New Year's for a drink of no season (the first cards were all for New Year). */
export const cardSeason = (c: { season?: SeasonId }): Season => seasonById(c.season) ?? seasonById("yilbasi")!;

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

/** "2 Ocak – 31 Ocak" */
export function seasonDates(s: Season, lang: "tr" | "en"): string {
  const day = ([m, d]: [number, number]) => new Date(Date.UTC(2001, m - 1, d)).toLocaleDateString(lang === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  return `${day(s.from)} – ${day(s.to)}`;
}

/** The season on now, else the next to open. */
export const nearestSeason = (d = new Date()): Season => seasonOn(d) ?? [...SEASONS].sort((a, b) => daysToStart(a, d) - daysToStart(b, d))[0];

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
