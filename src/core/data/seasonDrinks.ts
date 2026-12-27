/**
 * The seasons' drinks (see src/lib/seasons.ts). They join COCKTAILS with world "all"
 * and a `season`, so every recipe page, share link, party and My Bar works for them;
 * the menus show them under the season's heading while it is on.
 *
 * Yılbaşı: ten drinks for the last night of the year, three of them alcohol-free.
 * Sıfır Ocak: ten alcohol-free drinks for a dry January.
 * Sevgililer: ten for two glasses, three of them alcohol-free.
 */
import type { Cocktail, L } from "../types";

const l = (tr: string, en: string): L => ({ tr, en });
const YB = { world: "all", season: "yilbasi" } as const;
const MENU = l("Yılbaşı menüsü", "The New Year menu");
const OC = { world: "all", season: "ocak" } as const;
const OC_MENU = l("Sıfır Ocak menüsü", "The Dry January menu");
const SV = { world: "all", season: "sevgililer" } as const;
const SV_MENU = l("Sevgililer menüsü", "The Valentine's menu");
const p = (...parts: [string, number, boolean?][]) => parts.map(([id, ml, top]) => ({ id, ml, ...(top ? { top: true } : {}) }));

export const SEASON_DRINKS: Cocktail[] = [
  {
    ...YB, id: "nar-royale", name: l("Nar Royale", "Pomegranate Royale"), root: "highball", parent: "kir-royal",
    glass: "flute", ice: "none", method: "build", garnish: "pomegranate",
    parts: p(["pomegranate", 20], ["grenadine", 7.5], ["champagne", 100, true]),
    origin: MENU,
    story: l(
      "Anadolu'da yeni yıla girerken kapının eşiğinde nar kırılır: ne kadar çok tane saçılırsa yıl o kadar bereketli gelir, derler. Burada taneler kadehte, köpüğün içinde.",
      "In Anatolia a pomegranate is broken on the threshold as the year turns: the more seeds scatter, they say, the more plentiful the year. Here the seeds are in the glass, in the bubbles.",
    ),
    moods: ["celebrate", "romantic", "party"],
    note: l("Nar suyunu ve nar şurubunu (grenadine) soğuk kadehe koy, köpüklüyü kadehi yatırarak yavaşça doldur; tanelerle bitir.", "Pour the pomegranate juice and grenadine into a chilled flute, tilt it and fill slowly with the sparkling wine; finish with the seeds."),
  },
  {
    ...YB, id: "champagne-cocktail", name: l("Şampanya Kokteyli", "Champagne Cocktail"), root: "oldfashioned", parent: "old-fashioned", year: "1862",
    glass: "flute", ice: "none", method: "build", garnish: "lemon-twist",
    parts: p(["demerara", 5], ["angostura", 3], ["champagne", 120, true]),
    origin: l("ABD, 1862", "USA, 1862"),
    story: l(
      "Jerry Thomas'ın 1862 tarihli kitabındaki en eski kutlama kokteyli: bitterle ıslatılmış bir şeker küpü, üstüne şampanya. Küp eridikçe dipten ince bir kabarcık sütunu yükselir.",
      "The oldest celebration drink in Jerry Thomas's book of 1862: a sugar cube soaked in bitters, topped with champagne. As the cube dissolves, a fine column of bubbles rises from the bottom.",
    ),
    moods: ["celebrate", "romantic"],
    note: l("Bir şeker küpünü kadehin dibine koy, bitteri üstüne damlat, şampanyayla doldur. Küp yoksa 5 ml demerara şurubu.", "Drop a sugar cube into the glass, soak it with the bitters and fill with champagne. No cube: 5 ml demerara syrup."),
  },
  {
    ...YB, id: "sicak-sarap", name: l("Sıcak Şarap", "Mulled Wine"), root: "highball",
    glass: "toddy", ice: "none", method: "build", garnish: "star-anise",
    parts: p(["red-wine", 120], ["orange", 30], ["lemon", 10], ["honey", 10], ["cinnamon-syrup", 10]),
    origin: l("Avrupa'nın kış pazarları ve İstanbul'un ara sokakları", "Europe's winter markets and the side streets of Istanbul"),
    story: l(
      "Romalılardan beri baharatla ısıtılan şarap bugün Viyana'nın Noel pazarlarından Beyoğlu'nun ara sokaklarına kadar kışın kokusu: tarçın, portakal, bal ve yıldız anason.",
      "Wine warmed with spices since the Romans, and today the smell of winter from Vienna's Christmas markets to the back streets of Beyoğlu: cinnamon, orange, honey and star anise.",
    ),
    moods: ["fireside", "celebrate"],
    note: l("Kaynatmadan, buğusu çıkana kadar ısıt (70 °C civarı): kaynarsa alkol de koku da uçar. Buz yok.", "Warm until it steams, never to a boil (about 70 °C): boiling drives off the alcohol and the scent. No ice."),
  },
  {
    ...YB, id: "cayli-toddy", name: l("Çaylı Toddy", "Tea Toddy"), root: "highball",
    glass: "toddy", ice: "none", method: "build", garnish: "lemon-wheel",
    parts: p(["scotch", 45], ["honey", 15], ["lemon", 10], ["black-tea", 100]),
    origin: l("Britanya, 1700'ler; demli çayla", "Britain, 1700s; with brewed Turkish tea"),
    story: l(
      "Adı Hindistan'ın palmiye özü 'taddy'den, alışkanlığı 18. yüzyıl Britanya'sından: soğuk gecelerin viski, bal ve limonu. Sıcak suyun yerinde demli çay, ince belli bardaktan tanıdık o tavşan kanı renk.",
      "Its name comes from India's palm sap, 'taddy'; the habit from eighteenth-century Britain: whisky, honey and lemon for cold nights. Here brewed Turkish tea takes the hot water's place, in that familiar deep red.",
    ),
    moods: ["fireside", "nightcap"],
    note: l("Balı önce viskide erit, limonu ekle, çayı demlikten sıcak doldur.", "Melt the honey in the whisky first, add the lemon, then fill with hot tea straight from the pot."),
  },
  {
    ...YB, id: "buyuk-ikramiye", name: l("Büyük İkramiye", "The Jackpot"), root: "sidecar", parent: "sidecar",
    glass: "coupe", ice: "none", method: "shake", garnish: "edible-glitter",
    parts: p(["cognac", 30], ["mandarin", 30], ["cointreau", 10], ["champagne", 60, true]),
    origin: MENU,
    story: l(
      "Türkiye'de yılın son gecesi piyangonun büyük çekilişiyle geçer: masada mandalina, elde bilet. Mandalinalı bir Sidecar, köpüklüyle tamamlanır ve altın sim gibi parlar; kazanan bilet bu kadehte.",
      "In Turkey the last night of the year belongs to the lottery's great draw: mandarins on the table, a ticket in hand. A mandarin Sidecar, crowned with sparkling wine and gleaming like gold leaf: the winning ticket is in this glass.",
    ),
    moods: ["celebrate", "party"],
    note: l("Konyak, mandalina ve portakal likörünü buzla çalkala, soğuk kadehe süz, köpüklüyle tamamla.", "Shake the cognac, mandarin and orange liqueur with ice, strain into a chilled coupe and top with the sparkling wine."),
  },
  {
    ...YB, id: "geri-sayim", name: l("Geri Sayım", "Countdown"), root: "martini", parent: "manhattan",
    glass: "snifter", ice: "none", method: "stir", garnish: "orange-twist",
    parts: p(["cognac", 45], ["px-sherry", 15], ["orange-bitters", 2], ["chocolate-bitters", 1]),
    origin: MENU,
    story: l(
      "On ikiye beş kala karıştırılan son içki: konyak, Pedro Ximénez şerisinin kuru üzüm tatlılığı, portakal ve kakao. Kadeh boşaldığında yıl da biter.",
      "The last drink, stirred at five to midnight: cognac, the raisin sweetness of Pedro Ximénez, orange and cocoa. When the glass is empty, so is the year.",
    ),
    moods: ["nightcap", "celebrate"],
  },
  {
    ...YB, id: "kar-tanesi", name: l("Kar Tanesi", "Snowflake"), root: "flip",
    glass: "coupe", ice: "none", method: "shake", garnish: "nutmeg",
    parts: p(["vodka", 30], ["cacao-blanc", 20], ["cream", 30], ["vanilla-syrup", 5]),
    origin: MENU,
    story: l(
      "Beyaz kakao, krema ve vanilya: kadehte ilk kar. Brandy Alexander'ın kar beyazı kuzeni, gece yarısından sonra tatlının yerine.",
      "White cacao, cream and vanilla: the first snow in a glass. The snow-white cousin of the Brandy Alexander, in place of dessert after midnight.",
    ),
    moods: ["nightcap", "romantic"],
  },
  {
    ...YB, id: "mandalina-gazozu", name: l("Mandalina Gazozu", "Mandarin Soda"), root: "highball",
    glass: "highball", ice: "collins", method: "build", garnish: "orange-slice",
    parts: p(["mandarin", 60], ["lemon", 10], ["honey", 10], ["soda", 90, true]),
    origin: MENU,
    story: l(
      "Kaloriferin üstünde kuruyan mandalina kabukları: kışın en tanıdık kokusu. Taze sıkılmış mandalina, limon, bal ve soda; alkolsüz ve köpüklü.",
      "Mandarin peels drying on the radiator: the most familiar smell of winter. Fresh-squeezed mandarin, lemon, honey and soda; alcohol-free and fizzing.",
    ),
    moods: ["party", "brunch"],
  },
  {
    ...YB, id: "tarcinli-elma", name: l("Tarçınlı Elma", "Spiced Apple"), root: "highball",
    glass: "toddy", ice: "none", method: "build", garnish: "star-anise",
    parts: p(["apple", 140], ["lemon", 20], ["cinnamon-syrup", 10]),
    origin: MENU,
    story: l(
      "Sıcak şarabın alkolsüz kardeşi: elma suyu, tarçın ve yıldız anason birlikte ısınır, ev kurabiye kokar. Çocukların ve direksiyondakilerin kadehi de kalksın diye.",
      "Mulled wine's alcohol-free sibling: apple juice, cinnamon and star anise warmed together until the house smells of biscuits. So the children and the drivers can raise a glass too.",
    ),
    moods: ["fireside", "brunch"],
    note: l("Hepsini buğusu çıkana kadar ısıt, kaynatma. Buz yok.", "Warm everything until it steams; do not boil. No ice."),
  },
  {
    ...YB, id: "kis-isiltisi", name: l("Kış Işıltısı", "Winter Sparkle"), root: "highball",
    glass: "wine", ice: "cube", method: "build", garnish: "rosemary",
    parts: p(["cranberry", 60], ["rosemary-syrup", 10], ["lime", 10], ["zero-sparkling", 90, true]),
    origin: MENU,
    story: l(
      "Turna yemişi, biberiye ve alkolsüz köpüklü: kadehte küçük bir çam ağacı. Gece yarısı herkesin elinde bir kadeh olsun diye.",
      "Cranberry, rosemary and alcohol-free sparkling wine: a little fir tree in the glass. So that everyone has a glass in hand at midnight.",
    ),
    moods: ["celebrate", "party"],
  },

  // ── Sıfır Ocak: every one alcohol-free
  {
    ...OC, id: "ilk-gun", name: l("Birinci Gün", "Day One"), root: "highball",
    glass: "highball", ice: "collins", method: "build", garnish: "lime-wheel",
    parts: p(["cucumber", 45], ["lime", 15], ["elder-cordial", 15], ["soda", 90, true]),
    origin: OC_MENU,
    story: l(
      "2 Ocak sabahı: pencere açık, hava soğuk, bardakta salatalık ve mürver çiçeği. Yılın ilk sözü kolay tutulsun diye.",
      "The morning of 2 January: the window open, the air cold, cucumber and elderflower in the glass. A first promise that is easy to keep.",
    ),
    moods: ["brunch", "party"],
  },
  {
    ...OC, id: "kuru-ocak", name: l("Kuru Ocak", "Dry January"), root: "martini", parent: "martini",
    glass: "martini", ice: "none", method: "stir", garnish: "olive",
    parts: p(["zero-gin", 60], ["zero-dry", 20], ["olive-brine", 5], ["zero-bitters", 1]),
    origin: OC_MENU,
    story: l(
      "Dry'ın iki anlamı da bu kadehte: Martini gibi sek, Ocak gibi alkolsüz. Buz gibi, tuzlu, zeytinli; tören aynı tören.",
      "Both meanings of 'dry' in one glass: dry as a Martini, dry as January. Ice-cold, saline, with an olive; the ceremony is the same.",
    ),
    moods: ["nightcap", "celebrate"],
    note: l("Alkol olmayınca soğukluk her şeydir: kadehi dondurucuda beklet, 40 saniye karıştır.", "Without alcohol, cold is everything: keep the glass in the freezer and stir for 40 seconds."),
  },
  {
    ...OC, id: "kis-bahcesi", name: l("Kış Bahçesi", "Winter Garden"), root: "highball",
    glass: "toddy", ice: "none", method: "build", garnish: "lemon-wheel",
    parts: p(["green-tea", 130], ["lemon", 15], ["ginger-syrup", 10], ["honey", 10]),
    origin: OC_MENU,
    story: l(
      "Camın arkasında kar, içeride yeşil çay, zencefil ve bal. Boğazı ısıtır, sabahı çalmaz.",
      "Snow behind the glass; inside, green tea, ginger and honey. It warms the throat and leaves the morning alone.",
    ),
    moods: ["fireside", "brunch"],
    note: l("Çayı 80 °C suyla demle: kaynar su yeşil çayı acıtır. Buz yok.", "Brew the tea with water at 80 °C: boiling water turns green tea bitter. No ice."),
  },
  {
    ...OC, id: "sifir-spritz", name: l("Sıfır Spritz", "Zero Spritz"), root: "highball", parent: "aperol-spritz",
    glass: "wine", ice: "cube", method: "build", garnish: "orange-slice",
    parts: p(["zero-aperitivo", 45], ["blood-orange", 30], ["lemon", 10], ["zero-sparkling", 75, true], ["soda", 30, true]),
    origin: OC_MENU,
    story: l(
      "Akşamüstü beşte masaya gelen o turuncu kadeh Ocak'ta da gelsin: alkolsüz aperitif, kan portakalı ve köpük.",
      "That orange glass at five in the afternoon need not skip January: alcohol-free aperitivo, blood orange and bubbles.",
    ),
    moods: ["sunset", "party"],
  },
  {
    ...OC, id: "nar-serinligi", name: l("Nar Serinliği", "Pomegranate Cooler"), root: "highball",
    glass: "highball", ice: "crushed", method: "build", garnish: "rosemary",
    parts: p(["pomegranate", 60], ["lemon", 15], ["rosemary-syrup", 15], ["kombucha", 90, true]),
    origin: OC_MENU,
    story: l(
      "Ocak narın son ayı. Kombuçanın hafif ekşisi narın burukluğuyla buluşunca kadehte şarabı andıran bir derinlik kalır.",
      "January is the pomegranate's last month. Kombucha's light tang meets the fruit's tannin and leaves a depth that recalls wine.",
    ),
    moods: ["party", "romantic"],
  },
  {
    ...OC, id: "yavas-baslangic", name: l("Yavaş Başlangıç", "Slow Start"), root: "highball",
    glass: "rocks", ice: "sphere", method: "build", garnish: "orange-twist",
    parts: p(["cold-brew", 90], ["orange", 40], ["lemon", 10], ["maple", 15], ["zero-bitters", 2]),
    origin: OC_MENU,
    story: l(
      "Alarm çalmadan uyanılan ilk pazar: on altı saat demlenmiş soğuk kahve, portakal ve akçaağaç. Yıl uzun; acele etmeye gerek yok.",
      "The first Sunday you wake before the alarm: cold brew steeped for sixteen hours, orange and maple. The year is long; there is no need to rush.",
    ),
    moods: ["brunch", "sunset"],
  },
  {
    ...OC, id: "beyaz-sayfa", name: l("Beyaz Sayfa", "Clean Slate"), root: "daiquiri", parent: "daiquiri",
    glass: "coupe", ice: "none", method: "dryshake", garnish: "lime-wheel",
    parts: p(["coconut-water", 60], ["lime", 22.5], ["coconut-syrup", 20], ["aquafaba", 20]),
    origin: OC_MENU,
    story: l(
      "Üstünde henüz hiçbir şey yazmayan bir defterin ilk sayfası: hindistan cevizi suyu, misket limonu ve bembeyaz bir köpük.",
      "The first page of a notebook with nothing written on it yet: coconut water, lime and a pure white foam.",
    ),
    moods: ["romantic", "brunch"],
  },
  {
    ...OC, id: "sabah-kosusu", name: l("Sabah Koşusu", "Morning Run"), root: "highball", parent: "paloma",
    glass: "highball", ice: "collins", method: "build", garnish: "salt-rim",
    parts: p(["grapefruit", 60], ["honey", 15], ["soda", 90, true]),
    origin: OC_MENU,
    story: l(
      "Koşudan dönenin bardağı: greyfurt, bal, bir tutam tuz. Tuz greyfurtun acısını yumuşatır; Paloma'nın sabah insanı olan kardeşi.",
      "A glass for coming back from a run: grapefruit, honey, a pinch of salt. The salt softens the fruit's bitterness; the Paloma's early-rising sibling.",
    ),
    moods: ["brunch"],
  },
  {
    ...OC, id: "erken-yatan", name: l("Erken Yatan", "Early Night"), root: "highball", parent: "cayli-toddy",
    glass: "toddy", ice: "none", method: "build", garnish: "star-anise",
    parts: p(["black-tea", 100], ["zero-whisky", 45], ["lemon", 17.5], ["maple", 15], ["zero-bitters", 2]),
    origin: OC_MENU,
    story: l(
      "Saat on buçuk, ışıklar kısık. Alkolsüz viski, demli çay ve akçaağaç: toddy'nin bütün sıcaklığı, ertesi günün bütün sabahı.",
      "Half past ten, the lights low. Alcohol-free whisky, black tea and maple: all of a toddy's warmth, and all of tomorrow's morning.",
    ),
    moods: ["nightcap", "fireside"],
    note: l("Çay kafeinsizse uyku da yerinde kalır. Kaynatma, buz koyma.", "With a decaffeinated tea your sleep stays too. Do not boil, no ice."),
  },
  {
    ...OC, id: "otuz-birinci-gun", name: l("Otuz Birinci Gün", "Day Thirty-One"), root: "highball",
    glass: "flute", ice: "none", method: "build", garnish: "lemon-twist",
    parts: p(["sea-buckthorn", 15], ["honey", 10], ["zero-sparkling", 110, true]),
    origin: OC_MENU,
    story: l(
      "Ayın son akşamı, sözünü tutana altın renkli bir kadeh: kuzeyin turuncu meyvesi deniz topalağı, bal ve köpük. Kutlamak için sebep gerekmez, otuz bir gün yeter.",
      "The last evening of the month, a golden glass for a promise kept: the North's orange sea buckthorn and bubbles. No reason needed to celebrate; thirty-one days will do.",
    ),
    moods: ["celebrate"],
  },

  // ── Sevgililer: two glasses
  {
    ...SV, id: "ask-mektubu", name: l("Aşk Mektubu", "Love Letter"), root: "daiquiri", parent: "clover-club",
    glass: "coupe", ice: "none", method: "dryshake", garnish: "rose-petal",
    parts: p(["gin", 45], ["lemon", 22.5], ["raspberry-syrup", 15], ["rose", 5], ["egg-white", 20]),
    origin: SV_MENU,
    story: l(
      "Ahududu, gül ve cin; üstünde tek bir yaprak, zarfın mührü gibi. Clover Club'ın el yazısıyla yazılmış hali.",
      "Raspberry, rose and gin, with a single petal on top like the seal on an envelope. A Clover Club written by hand.",
    ),
    moods: ["romantic", "celebrate"],
  },
  {
    ...SV, id: "pembe-kopuk", name: l("Pembe Köpük", "Pink Fizz"), root: "highball", parent: "bellini",
    glass: "flute", ice: "none", method: "build", garnish: "rose-petal",
    parts: p(["strawberry-syrup", 15], ["lemon", 10], ["sparkling-rose", 100, true]),
    origin: SV_MENU,
    story: l(
      "Kapı çalındığında buzdolabından çıkacak kadeh: roze köpüklü, çilek ve bir damla limon. Hazırlaması bir dakika, bakması daha uzun.",
      "The glass to take from the fridge when the doorbell rings: sparkling rosé, strawberry and a little lemon. A minute to make, longer to look at.",
    ),
    moods: ["romantic", "celebrate"],
  },
  {
    ...SV, id: "kadife", name: l("Kırmızı Kadife", "Red Velvet"), root: "flip", parent: "brandy-alexander",
    glass: "coupe", ice: "none", method: "shake", garnish: "rose-petal",
    parts: p(["vodka", 30], ["chambord", 17.5], ["cacao-dark", 17.5], ["cream", 30]),
    origin: SV_MENU,
    story: l(
      "Kakao, frambuaz ve krema: tatlı tabağında değil kadehte bir red velvet. İki kaşık yerine iki yudum.",
      "Cocoa, raspberry and cream: a red velvet in a glass instead of on a plate. Two sips in place of two spoons.",
    ),
    moods: ["romantic", "nightcap"],
  },
  {
    ...SV, id: "kalp-atisi", name: l("Kalp Atışı", "Heartbeat"), root: "sidecar", parent: "margarita",
    glass: "rocks", ice: "cube", method: "shake", garnish: "sugar-rim",
    parts: p(["tequila", 45], ["cointreau", 10], ["lime", 22.5], ["strawberry-syrup", 15], ["chili-tincture", 1]),
    origin: SV_MENU,
    story: l(
      "Çilekli bir Margarita, içinde tek damla acı biber. İlk yudum tatlı, ikincisinde nabız hızlanır.",
      "A strawberry Margarita with one drop of chili. The first sip is sweet; at the second, the pulse picks up.",
    ),
    moods: ["romantic", "party"],
  },
  {
    ...SV, id: "subat-gecesi", name: l("Şubat Gecesi", "February Night"), root: "martini", parent: "manhattan",
    glass: "nicknora", ice: "none", method: "stir", garnish: "cherry",
    parts: p(["cognac", 45], ["sweet-vermouth", 25], ["cherry-heering", 15], ["chocolate-bitters", 2]),
    origin: SV_MENU,
    story: l(
      "Yılın en kısa ayı, en uzun akşam yemeği: konyak, vişne ve bir iz kakao. Tabaklar kalktıktan sonra, mumlar sönmeden önce.",
      "The shortest month and the longest dinner: cognac, cherry and a trace of cocoa. After the plates are cleared, before the candles go out.",
    ),
    moods: ["romantic", "nightcap"],
  },
  {
    ...SV, id: "ilk-dans", name: l("İlk Dans", "First Dance"), root: "highball",
    glass: "wine", ice: "cube", method: "build", garnish: "cherry-blossom",
    parts: p(["lychee", 30], ["elderflower", 20], ["lemon", 10], ["prosecco", 90, true]),
    origin: SV_MENU,
    story: l(
      "Liçi, mürver çiçeği ve prosecco: hafif, çiçekli, biraz baş döndürücü. Ayaklara basılmayan bir ilk dans.",
      "Lychee, elderflower and prosecco: light, floral, a little dizzying. A first dance with nobody's toes stepped on.",
    ),
    moods: ["romantic", "party"],
  },
  {
    ...SV, id: "eski-mektuplar", name: l("Eski Mektuplar", "Old Letters"), root: "oldfashioned", parent: "old-fashioned",
    glass: "rocks", ice: "sphere", method: "stir", garnish: "orange-twist",
    parts: p(["bourbon", 50], ["amaretto", 12.5], ["cherry-heering", 10], ["angostura", 2]),
    origin: SV_MENU,
    story: l(
      "Çekmecede kurdeleyle bağlı bir deste zarf: burbon, badem ve vişne. Yıllardır birlikte olanların kadehi; buz ağır erir, acele yoktur.",
      "A bundle of envelopes tied with ribbon in a drawer: bourbon, almond and cherry. For those long together; the ice melts slowly, there is no hurry.",
    ),
    moods: ["romantic", "nightcap", "fireside"],
  },
  {
    ...SV, id: "ilk-bulusma", name: l("İlk Buluşma", "First Date"), root: "highball", parent: "tom-collins",
    glass: "highball", ice: "collins", method: "build", garnish: "basil",
    parts: p(["zero-gin", 30], ["lemon", 22.5], ["strawberry-syrup", 22.5], ["soda", 90, true]),
    origin: SV_MENU,
    story: l(
      "Ellerin nereye konacağının bilinmediği o ilk akşam için: çilek, limon ve fesleğen. Alkolsüz, çünkü her cümle hatırlansın.",
      "For that first evening when nobody knows what to do with their hands: strawberry, lemon and basil. Alcohol-free, so every sentence is remembered.",
    ),
    moods: ["romantic", "brunch"],
  },
  {
    ...SV, id: "gul-serbeti", name: l("Gül Şerbeti", "Rose Sherbet"), root: "highball",
    glass: "flute", ice: "none", method: "build", garnish: "rose-petal",
    parts: p(["rose", 7.5], ["lemon", 12.5], ["raspberry-syrup", 7.5], ["zero-sparkling", 110, true]),
    origin: SV_MENU,
    story: l(
      "Osmanlı sofrasında misafiri gül şerbeti karşılardı. Burada köpüklü, pembe ve iki kadehlik.",
      "At the Ottoman table, rose sherbet was what greeted a guest. Here it sparkles, pink, and comes in twos.",
    ),
    moods: ["romantic", "celebrate"],
  },
  {
    ...SV, id: "iki-kasik", name: l("İki Kaşık", "Two Spoons"), root: "flip",
    glass: "toddy", ice: "none", method: "build", garnish: "nutmeg",
    parts: p(["coconut-milk", 110], ["espresso", 30], ["chocolate-syrup", 25]),
    origin: SV_MENU,
    story: l(
      "Tek tatlı, iki kaşık: sıcak çikolata, espresso ve hindistan cevizi sütü. Battaniye de tek olabilir.",
      "One dessert, two spoons: hot chocolate, espresso and coconut milk. One blanket will do as well.",
    ),
    moods: ["romantic", "fireside"],
    note: l("Sütü buğusu çıkana kadar ısıt, çikolatayı içinde erit, espressoyu en son ekle. Buz yok.", "Warm the milk until it steams, melt the chocolate into it and add the espresso last. No ice."),
  },
];
