/**
 * The wine, beer and coffee guide (/rehber, roadmap 2.3): eighteen styles, what stands beside fifteen dishes, and each
 * world's own pour. No brands: grapes, styles and places only. Every drink named here is a recipe of the site and every
 * style has its picture (`pour-<id>`, art/3b/export.mjs); tests/pours.test.mjs holds both to it.
 */
import type { Glass, L, WorldId } from "@/core/types";

const l = (tr: string, en: string): L => ({ tr, en });

export type PourKind = "wine" | "beer" | "coffee";
export interface Pour {
  id: string;
  kind: PourKind;
  name: L;
  /** grapes, styles or places to ask for */
  ask: L;
  taste: L;
  /** serving temperature, °C */
  temp: [number, number];
  glass: Glass;
  /** how to pour or make it */
  serve: L;
  /** recipes of the site made with it */
  drinks: string[];
}

export const POURS: Pour[] = [
  // ── wine
  { id: "sparkling", kind: "wine", name: l("Köpüklü", "Sparkling"), ask: l("Kapadokya Emir'i, şampanya, crémant, cava, prosecco", "Cappadocian Emir, Champagne, crémant, cava, prosecco"),
    taste: l("Yeşil elma, limon, taze ekmek; canlı bir ekşilik.", "Green apple, lemon, fresh bread; a lively acidity."), temp: [6, 8], glass: "flute",
    serve: l("Mantarı değil şişeyi çevir; bir iç çekiş gibi açılsın. Kadehi eğik tut, köpük kaçmasın.", "Turn the bottle, not the cork, and let it open with a sigh. Tilt the glass to keep the bubbles."), drinks: ["french-75", "twinkle", "kir-royal"] },
  { id: "crisp-white", kind: "wine", name: l("Diri beyaz", "Crisp white"), ask: l("Emir, genç Narince, Sauvignon Blanc, Albariño, Chablis", "Emir, young Narince, Sauvignon Blanc, Albariño, Chablis"),
    taste: l("Greyfurt, yeşil elma, taze ot; tuzlu, kısa ve temiz.", "Grapefruit, green apple, cut grass; saline, short and clean."), temp: [8, 10], glass: "wine",
    serve: l("Buzdolabından çıkar, on dakika sonra dök. Kadehin üçte birini doldur.", "Take it out of the fridge and pour ten minutes later. Fill a third of the glass."), drinks: ["spritzer", "sangria-blanca", "kir"] },
  { id: "full-white", kind: "wine", name: l("Dolgun beyaz", "Full white"), ask: l("Meşede dinlenmiş Narince ya da Chardonnay, Viognier", "Oak-aged Narince or Chardonnay, Viognier"),
    taste: l("Olgun şeftali, tereyağı, fındık; geniş ve yumuşak.", "Ripe peach, butter, hazelnut; broad and soft."), temp: [10, 13], glass: "wine",
    serve: l("Çok soğuk içilirse meşe acılaşır, meyve saklanır: dolaptan yarım saat önce çıkar.", "Too cold and the oak turns bitter while the fruit hides: take it out half an hour before."), drinks: ["kir"] },
  { id: "rose", kind: "wine", name: l("Roze", "Rosé"), ask: l("Kalecik Karası rozesi, Çalkarası, Provence", "Kalecik Karası rosé, Çalkarası, Provence"),
    taste: l("Çilek, karpuz, şeftali; kuru ve ferah.", "Strawberry, watermelon, peach; dry and fresh."), temp: [8, 10], glass: "wine",
    serve: l("Rengi tatlılığını söylemez: açık da koyu da kuru olabilir. Gençken iç.", "The colour says nothing of sweetness: pale or deep, it can be dry. Drink it young."), drinks: ["salon-rose"] },
  { id: "orange", kind: "wine", name: l("Turuncu", "Orange"), ask: l("Kabuğuyla mayalanan beyazlar: Gürcistan'ın kvevri'leri, Friuli, Anadolu'nun küp şarapları", "Whites fermented on their skins: Georgia's qvevri, Friuli, Anatolia's jar wines"),
    taste: l("Kuru kayısı, siyah çay, ceviz; beyaz şarapta tanen.", "Dried apricot, black tea, walnut; tannin in a white wine."), temp: [12, 14], glass: "wine",
    serve: l("Beyaz gibi değil, hafif kırmızı gibi düşün: az serin, geniş kadeh.", "Think of it as a light red, not a white: just cool, in a wide glass."), drinks: [] },
  { id: "light-red", kind: "wine", name: l("Hafif kırmızı", "Light red"), ask: l("Kalecik Karası, Papazkarası, Pinot Noir, Gamay", "Kalecik Karası, Papazkarası, Pinot Noir, Gamay"),
    taste: l("Çilek, vişne, menekşe; ince tanen, ipek gibi.", "Strawberry, sour cherry, violet; fine tannin, like silk."), temp: [13, 15], glass: "wine",
    serve: l("Yazın yirmi dakika buzdolabında beklet: meyvesi parlar.", "In summer give it twenty minutes in the fridge: the fruit lights up."), drinks: ["tinto-de-verano", "claret-cup"] },
  { id: "full-red", kind: "wine", name: l("Gövdeli kırmızı", "Full red"), ask: l("Öküzgözü, Boğazkere, Cabernet Sauvignon, Syrah, Malbec", "Öküzgözü, Boğazkere, Cabernet Sauvignon, Syrah, Malbec"),
    taste: l("Böğürtlen, erik, baharat; sıkı tanen, uzun bitiş.", "Blackberry, plum, spice; firm tannin, a long finish."), temp: [16, 18], glass: "wine",
    serve: l("'Oda sıcaklığı' eski, serin odalar içindi: 22 °C fazla. Gençse bir saat önce sürahiye al.", "'Room temperature' meant old, cool rooms: 22 °C is too warm. Decant a young one an hour ahead."), drinks: ["new-york-sour", "sangria", "kalimotxo"] },
  { id: "fortified", kind: "wine", name: l("Güçlendirilmiş", "Fortified"), ask: l("Fino şeri, Pedro Ximénez, ruby ve beyaz porto, vermut", "Fino sherry, Pedro Ximénez, ruby and white port, vermouth"),
    taste: l("Fino kuru ve tuzlu, porto tatlı ve böğürtlenli: aynı ailenin iki ucu.", "Fino dry and salty, port sweet with blackberry: two ends of one family."), temp: [8, 14], glass: "nicknora",
    serve: l("Küçük kadeh, 75 ml. Fino'yu 8, portoyu 14 derecede iç; açılan fino dolapta bir hafta dayanır.", "A small glass, 75 ml. Drink fino at 8 degrees and port at 14; an open fino keeps a week in the fridge."), drinks: ["bamboo", "porto-tonico", "rebujito", "up-to-date"] },

  // ── beer
  { id: "lager", kind: "beer", name: l("Lager ve Pilsner", "Lager and Pilsner"), ask: l("Çek ve Alman pilsneri, helles, pirinç lageri", "Czech and German pilsner, helles, rice lager"),
    taste: l("Taze ekmek, çimen, şerbetçiotu; gevrek ve kuru.", "Fresh bread, grass, hops; crisp and dry."), temp: [4, 6], glass: "beer",
    serve: l("Bardağı soğuk suyla çalkala, 45 derece eğ, son üçte birde düzelt: iki parmak köpük kalsın.", "Rinse the glass with cold water, tilt it 45 degrees and straighten for the last third: leave two fingers of head."), drinks: ["michelada", "radler", "lagerita"] },
  { id: "wheat", kind: "beer", name: l("Buğday birası", "Wheat beer"), ask: l("Bavyera hefeweizen'i, Belçika witbier'i, Berliner Weisse", "Bavarian hefeweizen, Belgian witbier, Berliner Weisse"),
    taste: l("Muz, karanfil, portakal kabuğu; bulutlu ve yumuşak.", "Banana, clove, orange peel; cloudy and soft."), temp: [6, 8], glass: "beer",
    serve: l("Son yudumu şişede çevirip mayayı kaldır, köpüğün üstüne dök: bulutu odur.", "Swirl the last mouthful to lift the yeast and pour it over the head: that is its cloud."), drinks: ["beermosa", "beers-knees", "berliner-weisse"] },
  { id: "pale-ale", kind: "beer", name: l("Pale Ale ve IPA", "Pale ale and IPA"), ask: l("Session, West Coast, bulanık (hazy) IPA", "Session, West Coast, hazy IPA"),
    taste: l("Mango, çam, greyfurt; belirgin bir acılık.", "Mango, pine, grapefruit; a clear bitterness."), temp: [7, 10], glass: "beer",
    serve: l("Şerbetçiotunun kokusu haftalarla ölçülür: şişenin dolum tarihine bak, tazesini al.", "Hop aroma is counted in weeks: check the bottling date and buy it fresh."), drinks: [] },
  { id: "amber", kind: "beer", name: l("Amber ve manastır birası", "Amber and abbey ale"), ask: l("Amber ale, bock, Belçika dubbel ve tripel'i", "Amber ale, bock, Belgian dubbel and tripel"),
    taste: l("Karamel, kuru erik, karanfil; sıcak ve dolgun.", "Caramel, prune, clove; warm and full."), temp: [10, 13], glass: "snifter",
    serve: l("%7'yi geçenler şarap gibi içilir: küçük kadeh, acele yok.", "Above 7% drink it like a wine: a small glass, no hurry."), drinks: [] },
  { id: "stout", kind: "beer", name: l("Stout ve Porter", "Stout and porter"), ask: l("Kuru İrlanda stout'u, yulaflı stout, porter", "Dry Irish stout, oatmeal stout, porter"),
    taste: l("Kahve, bitter çikolata, kavrulmuş arpa; kremsi.", "Coffee, dark chocolate, roasted barley; creamy."), temp: [8, 12], glass: "beer",
    serve: l("İki seferde dök: önce dörtte üçü, köpük oturunca kalanı.", "Pour in two goes: three quarters first, the rest once it has settled."), drinks: ["black-velvet"] },
  { id: "cider", kind: "beer", name: l("Elma şarabı", "Cider"), ask: l("Normandiya, Bask Ülkesi, Somerset", "Normandy, the Basque Country, Somerset"),
    taste: l("Olgun elma, saman, ekşi bir köpük.", "Ripe apple, hay, a tart sparkle."), temp: [6, 9], glass: "wine",
    serve: l("Bask usulü: şişeyi başının üstünden, bardağı belinden tut; yüksekten düşen içki köpürür.", "The Basque way: bottle above your head, glass at your hip; the fall makes it foam."), drinks: ["kir-normand", "stone-fence"] },

  // ── coffee
  { id: "espresso", kind: "coffee", name: l("Espresso", "Espresso"), ask: l("Orta–koyu kavrum, çok ince öğütülmüş", "Medium to dark roast, very finely ground"),
    taste: l("Kakao, karamel, yoğun bir acılık; üstünde fındık rengi krema.", "Cocoa, caramel, a dense bitterness under hazel crema."), temp: [60, 65], glass: "shot",
    serve: l("18 gram kahve, 36 gram içki, 25–30 saniye. Kokteyl için hemen soğut: bekledikçe acılaşır.", "18 grams in, 36 grams out, 25–30 seconds. For a cocktail chill it at once: it grows bitter as it waits."), drinks: ["espresso-martini", "carajillo", "espresso-tonic", "cafe-bombon"] },
  { id: "filter", kind: "coffee", name: l("Filtre", "Filter"), ask: l("Açık–orta kavrum, tek köken; orta öğütüm", "Light to medium roast, single origin; medium grind"),
    taste: l("Çiçek, narenciye, fındık; çay kadar temiz.", "Blossom, citrus, nut; as clean as tea."), temp: [60, 65], glass: "toddy",
    serve: l("Bir litre suya 60 gram kahve, 92–96 °C, dört dakikaya yakın.", "60 grams of coffee to a litre, water at 92–96 °C, close to four minutes."), drinks: ["pharisaer", "cafe-brulot", "ca-phe-sua-da", "mazagran"] },
  { id: "cold-brew", kind: "coffee", name: l("Soğuk demleme", "Cold brew"), ask: l("Orta kavrum, iri öğütülmüş", "Medium roast, coarsely ground"),
    taste: l("Bitter çikolata, vişne; ekşiliği az, gövdesi yuvarlak.", "Dark chocolate, cherry; low in acid, round in body."), temp: [4, 6], glass: "rocks",
    serve: l("Bir ölçü kahve, sekiz ölçü soğuk su, dolapta 12–16 saat; süz, bir hafta içinde bitir.", "One part coffee to eight of cold water, 12–16 hours in the fridge; strain and finish within a week."), drinks: ["dark-matter"] },
  { id: "turkish", kind: "coffee", name: l("Türk kahvesi", "Turkish coffee"), ask: l("Pudra gibi öğütülmüş, taze çekilmiş", "Ground to powder, freshly milled"),
    taste: l("Kavruk, kadifemsi; telvesi fincanın dibinde bekler.", "Roasted, velvety; the grounds wait at the bottom of the cup."), temp: [65, 70], glass: "fincan",
    serve: l("Fincan başına 7 gram kahve, 70 ml soğuk su, ağır ateş. Köpük kabarınca al, kaynatma; yanında bir bardak su.", "7 grams a cup, 70 ml of cold water, a low flame. Take it off as the foam rises, never let it boil; a glass of water beside it."), drinks: ["kahve-fali"] },
];

/** "Masada ne var?": for each dish a wine, a beer, a drink of the site, an alcohol-free one, and why. */
export interface Dish { id: string; name: L; wine: string; beer: string; drink: string; zero: string; why: L }
export const DISHES: Dish[] = [
  { id: "meze", name: l("Meze", "Meze"), wine: "crisp-white", beer: "lager", drink: "bozcaada", zero: "limonana",
    why: l("Küçük tabaklar yoğurt, sarımsak ve zeytinyağı taşır: ferah ve ekşi olan her lokmadan sonra ağzı temizler.", "Small plates carry yoghurt, garlic and olive oil: something fresh and tart clears the palate after every bite.") },
  { id: "fish", name: l("Izgara balık", "Grilled fish"), wine: "crisp-white", beer: "wheat", drink: "tom-collins", zero: "cucumber-cooler",
    why: l("Balığa limon sıktığın gibi düşün: diri bir ekşilik eti tatlandırır. Tanen balığın yağıyla metalik bir tat bırakır, kırmızıdan kaçın.", "Think of the lemon you squeeze on it: a bright acidity sweetens the flesh. Tannin turns metallic with fish oil, so leave the reds.") },
  { id: "shellfish", name: l("Midye, karides, istiridye", "Mussels, prawns, oysters"), wine: "sparkling", beer: "stout", drink: "black-velvet", zero: "virgin-mary",
    why: l("Tuz, köpüğü ve kuruluğu sever. Stout ile istiridye Londra'nın eski alışkanlığıdır: kavruk acılık denizin tuzunu tatlı gösterir.", "Salt loves bubbles and dryness. Stout with oysters is an old London habit: the roast makes the sea taste sweet.") },
  { id: "kebab", name: l("Kebap ve kırmızı et", "Kebabs and red meat"), wine: "full-red", beer: "amber", drink: "new-york-sour", zero: "nar-serbeti",
    why: l("Etin yağı ve proteini taneni yumuşatır, tanen de yağı keser: ikisi birbirini hafifletir.", "The meat's fat and protein soften the tannin and the tannin cuts the fat: each makes the other lighter.") },
  { id: "chicken", name: l("Tavuk", "Chicken"), wine: "full-white", beer: "wheat", drink: "gold-rush", zero: "arnold-palmer",
    why: l("Yumuşak bir ete yumuşak bir gövde. Kızarmış deri biraz meşe ve bal ister.", "A gentle body for a gentle meat. Crisp skin asks for a little oak and honey.") },
  { id: "olive-oil", name: l("Zeytinyağlılar", "Vegetables in olive oil"), wine: "rose", beer: "wheat", drink: "aegean-garden", zero: "limonana",
    why: l("Enginar ve kuşkonmaz şarabı tuhaf bir tatlılığa çeker; roze ve otlu içkiler bundan en az etkilenir.", "Artichoke and asparagus push wine into an odd sweetness; rosé and herbal drinks mind it least.") },
  { id: "spicy", name: l("Acılı yemekler", "Spicy food"), wine: "rose", beer: "wheat", drink: "moscow-mule", zero: "mango-lassi",
    why: l("Alkol ve şerbetçiotu acıyı körükler. Düşük alkol, biraz tatlılık, en çok da süt yangını söndürür.", "Alcohol and hops fan the heat. Low strength, a little sweetness and above all milk put out the fire.") },
  { id: "tomato", name: l("Domatesli makarna, pizza", "Tomato pasta, pizza"), wine: "light-red", beer: "lager", drink: "americano", zero: "nogroni",
    why: l("Domates ekşidir; yanındaki en az onun kadar canlı olmazsa sönük kalır.", "Tomato is sour; whatever stands beside it must be at least as lively or it falls flat.") },
  { id: "mushroom", name: l("Mantar, trüf, risotto", "Mushrooms, truffle, risotto"), wine: "light-red", beer: "amber", drink: "bamboo", zero: "kombucha-spritz",
    why: l("Toprak kokusu toprak kokusunu bulur: Pinot Noir'ın orman zemini ve şerinin fındığı.", "Earth finds earth: the forest floor of a Pinot Noir and the nuttiness of sherry.") },
  { id: "fried", name: l("Burger ve kızartma", "Burgers and fried food"), wine: "sparkling", beer: "pale-ale", drink: "gin-tonic", zero: "roy-rogers",
    why: l("Kabarcık ve acılık yağı ağızdan süpürür: patates kızartmasının en iyi dostu şampanyadır, şaka değil.", "Bubbles and bitterness sweep the fat away: the best friend of a French fry is Champagne, no joke.") },
  { id: "soft-cheese", name: l("Beyaz ve taze peynir", "White and fresh cheese"), wine: "crisp-white", beer: "cider", drink: "kir-normand", zero: "agua-de-sandia",
    why: l("Taze peynirin tuzu ve ekşisi kendine benzeyeni arar; keçi peyniri ile Sauvignon Blanc aynı vadinin çocukları.", "The salt and tang of fresh cheese look for their like; goat's cheese and Sauvignon Blanc grew up in one valley.") },
  { id: "aged-cheese", name: l("Eski ve küflü peynir", "Aged and blue cheese"), wine: "fortified", beer: "amber", drink: "up-to-date", zero: "tarcinli-elma",
    why: l("Tuz ile tatlının en eski evliliği: rokfor ile porto, eski kaşar ile incir ve şeri.", "The oldest marriage of salt and sweet: Roquefort with port, aged kaşar with figs and sherry.") },
  { id: "chocolate", name: l("Çikolatalı tatlı", "Chocolate desserts"), wine: "fortified", beer: "stout", drink: "revolver", zero: "cafe-bombon",
    why: l("İçki tatlıdan en az onun kadar tatlı ya da kavruk olmalı; kuru şarap çikolatanın yanında ekşir.", "The drink must be as sweet or as roasted as the dessert; a dry wine turns sour beside chocolate.") },
  { id: "baklava", name: l("Baklava ve şerbetliler", "Baklava and syrup sweets"), wine: "sparkling", beer: "stout", drink: "antep-old-fashioned", zero: "mazagran",
    why: l("Şerbete şeker eklenmez: acı bir kahve ya da kuru bir köpük fıstığı öne çıkarır.", "Never add sugar to syrup: a bitter coffee or a dry sparkle brings the pistachio forward.") },
  { id: "breakfast", name: l("Kahvaltı", "Breakfast"), wine: "sparkling", beer: "wheat", drink: "mimosa", zero: "freddo-espresso",
    why: l("Yumurta ağzı kaplar; portakal, köpük ve kahve onu açar.", "Egg coats the mouth; orange, bubbles and coffee open it again.") },
];

/** A 33 cl beer has less to cool than a 75 cl bottle, and more side for it. */
const SIZE: Record<PourKind, number> = { wine: 1, beer: 0.6, coffee: 1 };
/** minutes to the middle of a style's range from a room at `from` °C, in ice water, the freezer and the fridge */
export function chill(p: Pour, from: number): Record<Place, number | null> {
  const to = (p.temp[0] + p.temp[1]) / 2;
  const m = (place: Place) => {
    const t = minutesTo(from, to, place);
    return t === null ? null : t * SIZE[p.kind];
  };
  return { ice: m("ice"), freezer: m("freezer"), fridge: m("fridge") };
}

/** Each world's own pour, and what its host says of it. */
export const HOUSE: Record<WorldId, { pour: string; line: L }> = {
  maison: { pour: "sparkling", line: l("Le Grand Bar'da akşam bir mantar sesiyle başlar.", "At Le Grand Bar the evening begins with a cork.") },
  anatolia: { pour: "turkish", line: l("Meyhanede son söz kahvenindir; fincanı kapatmayı unutmayın.", "At the meyhane coffee has the last word; do not forget to turn the cup.") },
  cosmos: { pour: "cold-brew", line: l("On altı saatlik demleme: yörüngede acele eden olmaz.", "Sixteen hours of brewing: nobody hurries in orbit.") },
  jazz: { pour: "stout", line: l("Fincanda gelir, kahve sanılır. Kimse sormaz.", "It comes in a cup and passes for coffee. Nobody asks.") },
  sakura: { pour: "lager", line: l("Pirinç lageri, ince bardak, iki parmak köpük: önce göz içer.", "Rice lager, a thin glass, two fingers of foam: the eye drinks first.") },
  alchemist: { pour: "orange", line: l("Beyaz üzüm, kabuğuyla kırk gün: en eski dönüşüm.", "White grapes, forty days on their skins: the oldest transmutation.") },
  tiki: { pour: "wheat", line: l("Muz kokusu mayadan gelir; ada kokusu bizden.", "The banana comes from the yeast; the island comes from us.") },
  boreal: { pour: "amber", line: l("Dışarısı eksi yirmi. Koyu, ağır ve ılıkça.", "It is minus twenty outside. Dark, heavy and barely cool.") },
  riviera: { pour: "rose", line: l("Terasta öğle uzar; roze de.", "Lunch runs long on the terrace, and so does the rosé.") },
};

export const pourById = (id: string) => POURS.find((p) => p.id === id);

/**
 * How long a 750 ml bottle takes from one temperature to another (Newton's law of cooling; the constants come from
 * the usual kitchen measures: a fridge takes a room-warm white about two and a half hours, ice water some twenty
 * minutes). Null: that place never gets it there.
 */
export const PLACES = { ice: { at: 0, k: 0.05 }, freezer: { at: -18, k: 0.011 }, fridge: { at: 4, k: 0.0085 } } as const;
export type Place = keyof typeof PLACES;
export function minutesTo(from: number, to: number, place: Place): number | null {
  const { at, k } = PLACES[place];
  if (to >= from) return 0;
  if (to <= at + 0.5) return null;
  return Math.log((from - at) / (to - at)) / k;
}
