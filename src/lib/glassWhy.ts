import type { Glass, L } from "@/core/types";

const l = (tr: string, en: string): L => ({ tr, en });

/**
 * "Neden bu kadeh?" (roadmap 1.8): what each glass does for the drink in it, one or two sentences.
 * On every drink page and on /glass-ice. A new vessel needs a line here (tests/glass.test.mjs).
 */
export const GLASS_WHY: Record<Glass, L> = {
  coupe: l("Şampanya için doğdu, şimdi buzsuz içilen sour'ların evi. Geniş yüzey köpüğü taşır, sap elinin sıcağını içkiden uzak tutar.", "Born for champagne, now home to sours served up. The wide surface carries the foam; the stem keeps your hand's warmth away."),
  martini: l("Geniş ağız kokuyu açar, sap içkiyi soğuk tutar. Küçük doldur: ısınmadan bitsin.", "The wide mouth opens the aroma and the stem keeps the drink cold. Pour it small, so it is gone before it warms."),
  nicknora: l("Coupe'tan dar ve derin: içki daha az dökülür, koku burnunun altında toplanır.", "Narrower and deeper than a coupe: it spills less and gathers the aroma under your nose."),
  rocks: l("Kalın taban karıştırmaya ve ezmeye dayanır, geniş ağız tek büyük buza yer açar. Buz eridikçe içki yavaşça yumuşar.", "The thick base stands up to stirring and muddling, and the wide mouth takes one big piece of ice. The drink softens slowly as it melts."),
  highball: l("Uzun ve dar: yüzey küçük olduğu için gaz geç kaçar, bol buz içkiyi sonuna kadar soğuk tutar.", "Tall and narrow: the small surface holds the fizz, and plenty of ice keeps it cold to the end."),
  flute: l("Dar gövde kabarcıkları uzun bir yoldan yukarı taşır, küçük ağız gazı korur.", "The narrow bowl sends the bubbles up a long way, and the small mouth keeps them in."),
  wine: l("Geniş hazne buza, meyveye ve kokuya yer bırakır. Saptan tut: içki geç ısınır.", "The generous bowl leaves room for ice, fruit and aroma. Hold it by the stem and it warms slowly."),
  julep: l("Metal buzun soğuğunu hemen dışarı taşır, kupa dıştan buğulanır. Ağzından ya da dibinden tut: buğu bozulmaz, elin üşümez.", "The metal brings the cold of the ice straight to the outside and the cup frosts over. Hold it by the rim or the foot: the frost stays and so does the warmth of your hand."),
  hurricane: l("Adını kasırga lambasının camından alır. Bel buzu yerinde tutar, açılan ağız meyve garnitürüne yer bırakır.", "Named after the glass of a hurricane lamp. The waist keeps the ice in place and the flared mouth leaves room for the fruit."),
  snifter: l("Geniş karın içkiyi avucunda yavaşça ısıtır, daralan ağız yükselen kokuyu toplar. Az doldur: üstteki boşluk koku içindir.", "The wide belly lets your palm warm the drink slowly and the narrowing mouth gathers what rises. Pour it low: the empty space is for the aroma."),
  glencairn: l("Viski tadımı için çizilmiş lale biçimli kadeh: karnı rengi gösterir, dar boynu kokuyu burnuna taşır. Kalın tabanından tut.", "A tulip drawn for tasting whisky: the belly shows the colour and the narrow neck carries the aroma to your nose. Hold it by its solid foot."),
  beer: l("Yukarı doğru açılan gövde köpüğü ayakta tutar, köpük de kokuyu ve gazı saklar. Ağır tabandan ya da alttan tut: bira soğuk kalsın.", "The flaring body holds the head up, and the head keeps in the aroma and the bubbles. Hold it low, by its heavy base, so the beer stays cold."),
  mug: l("Bakır ısıyı çok hızlı iletir: buz kupayı anında soğutur, soğuğu dudağında hissedersin.", "Copper conducts heat very quickly: the ice chills the mug at once and you feel the cold on your lips."),
  tiki: l("Seramik kalın ve opaktır: kırık buz içinde saklanır, içeriği sürpriz kalır. Süsü taşıyacak ağırlığı da vardır.", "The ceramic is thick and opaque: crushed ice hides inside and the drink stays a surprise. It is heavy enough to carry its garnish, too."),
  toddy: l("Sap elini sıcaktan korur, cam rengi gösterir. Doldurmadan önce sıcak suyla ısıt.", "The handle keeps your hand off the heat and the glass shows the colour. Warm it with hot water before you pour."),
  shot: l("Küçük ve dar: ölçüyü sınırlar, katmanları üst üste net gösterir.", "Small and narrow: it limits the measure and shows the layers clearly, one above another."),
  fincan: l("Küçük hacim yoğun içkiyi kısa tutar, metal zarf elinle fincan arasında durur. Kahve kokusunu çağırır.", "Its small size keeps a rich drink short, and the metal holder stands between your hand and the cup. It calls coffee to mind."),
  istikan: l("İnce bel rahat tutulur, geniş ağız kokuyu açar, cam rengi gösterir.", "The slim waist sits well in the hand, the wider mouth opens the aroma and the glass shows the colour."),
  raki: l("Uzun, dar ve ince cam: rakıya su değdiğinde beyazlaşmasını izlersin.", "Tall, narrow and thin: you watch the rakı turn white as the water meets it."),
  ochoko: l("Birkaç yudumluk kâse: içki ısınmadan biter, sofrada yeniden doldurmak bir nezakettir.", "A cup of a few sips: the drink is gone before it warms, and refilling it for one another is a courtesy."),
  masu: l("Bir zamanlar pirinç ölçeğiydi. Selvi ağacı içkiye hafif, reçineli bir koku katar.", "Once a measure for rice. The cypress wood lends the drink a faint, resinous scent."),
  teacup: l("Yasak yıllarının kılığı: dışarıdan bakan çay sanır. İnce porselen dudakta hafiftir.", "The disguise of the Prohibition years: from outside it looks like tea. Thin porcelain is light on the lips."),
  orb: l("Küre gövde kokuyu içinde toplar, rengi her yandan gösterir.", "The round bowl gathers the aroma inside and shows the colour from every side."),
  beaker: l("Düz duvar ve geniş ağız: buz rahat girer, seviyeyi gözle okursun.", "Straight walls and a wide mouth: ice goes in easily and you can read the level by eye."),
  flask: l("Geniş gövde kokuyu biriktirir, dar boyun onu yavaşça bırakır. Çevirdikçe içki açılır.", "The wide body collects the aroma and the narrow neck lets it out slowly. Swirl it and the drink opens."),
  coconut: l("Kabuk kalındır, soğuğu iyi tutar. Kırık buz ve hindistan cevizi kokusu bir arada.", "The shell is thick and holds the cold well. Crushed ice and the scent of coconut together."),
  pineapple: l("Oyulmuş meyve hem kap hem garnitür: içki dururken ananasın kokusunu alır.", "The hollowed fruit is both cup and garnish: the drink takes on the pineapple's scent as it stands."),
  ryumka: l("Dondurucudan çıkar, küçük ve ayaklı: içki buz gibi gelir, buzla sulanmaz.", "Straight from the freezer, small and footed: the drink arrives ice cold with no ice to water it."),
  kuksa: l("Huş ağacından oyulur. Ahşap ısıyı yavaş iletir: sıcak içki elini yakmaz, soğuk içki geç ısınır.", "Carved from birch. Wood conducts heat slowly: a hot drink will not burn your hand and a cold one warms late."),
  iceglass: l("Bardağın kendisi buz: içki ilk andan soğuk. Bir peçeteyle tut ve oyalanma.", "The glass itself is ice: the drink is cold from the first moment. Hold it with a napkin and do not linger."),
  kylix: l("Antik şölenlerin sığ, iki kulplu kâsesi: geniş yüzey kokuyu hemen açar.", "The shallow, two-handled cup of ancient feasts: its wide surface opens the aroma at once."),
  terracotta: l("Sırsız toprak suyu içine çeker, su uçarken kabı serinletir. Soğuk suyla ıslatıp doldur.", "Unglazed clay soaks up water and cools as it evaporates. Wet it with cold water before you pour."),
};
