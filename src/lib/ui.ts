import type { L, Lang } from "./types";

const dict = {
  brand: { tr: "GARNISH", en: "GARNISH" },
  brandSub: { tr: "COCKTAIL WORLDS", en: "COCKTAIL WORLDS" },
  chooseWorld: { tr: "Dünyanı seç", en: "Choose your world" },
  chooseWorldSub: {
    tr: "Her dünyanın kendi renkleri, motifleri ve özel kokteylleri var. İstediğin an değiştirebilirsin.",
    en: "Every world has its own colours, motifs and exclusive cocktails. You can switch at any time.",
  },
  enter: { tr: "Gir", en: "Enter" },
  sfxOn: { tr: "Geçiş sesleri açık", en: "Transition sounds on" },
  sfxOff: { tr: "Geçiş sesleri kapalı", en: "Transition sounds off" },
  changeWorld: { tr: "Dünya değiştir", en: "Change world" },
  palette: { tr: "Renk", en: "Palette" },
  password: { tr: "Parola?", en: "Password?" },
  passwordWrong: { tr: "Kapı kapalı kaldı. Tekrar dene.", en: "The door stays shut. Try again." },
  knock: { tr: "Kapıyı çal", en: "Knock" },
  back: { tr: "Geri", en: "Back" },
  // nav
  nav_home: { tr: "Giriş", en: "Home" },
  nav_cocktails: { tr: "Kokteyller", en: "Cocktails" },
  nav_cellar: { tr: "The Cellar", en: "The Cellar" },
  nav_atelier: { tr: "The Atelier", en: "The Atelier" },
  nav_lineage: { tr: "The Lineage", en: "The Lineage" },
  nav_concierge: { tr: "Concierge", en: "Concierge" },
  nav_bar: { tr: "Barım", en: "My Bar" },
  nav_glass: { tr: "Glass & Ice", en: "Glass & Ice" },
  nav_games: { tr: "Oyunlar", en: "Games" },
  nav_worlds: { tr: "Dünyalar", en: "Worlds" },
  youAreHere: { tr: "Buradasın", en: "You are here" },
  travelTo: { tr: "Yolculuğa çık", en: "Travel here" },
  gamesSub: { tr: "Her dünyanın kendi oyunu var: bilmeceler, bulmacalar ve bir parça eğlence.", en: "Every world has its own game: riddles, puzzles and a little play." },
  nav_collection: { tr: "Koleksiyonum", en: "My Collection" },
  menu: { tr: "Menü", en: "Menu" },
  close: { tr: "Kapat", en: "Close" },
  openMenu: { tr: "Menüyü aç", en: "Open the menu" },
  orBrowse: { tr: "ya da sitenin tamamı için GARNISH'e dokun", en: "or tap GARNISH for everything else" },
  // sections
  cellarSub: { tr: "Malzemeler, bir şarap mahzeni gibi: tadım notları, kökenler ve hikâyeler.", en: "Ingredients, like a wine cellar: tasting notes, origins and stories." },
  cocktailsSub: { tr: "Klasikler her dünyada; imzalar yalnızca kendi dünyasında.", en: "Classics in every world; signatures only in their own." },
  atelierSub: { tr: "Kendi imza kokteylini tasarla. Altın terazi dengeyi anlık ölçer.", en: "Design your own signature cocktail. The golden scale measures balance live." },
  lineageSub: { tr: "Her kokteyl altı ana aileden birine aittir. Kökleri, dalları ve senin eklediklerini keşfet.", en: "Every cocktail belongs to one of six families. Explore the roots, branches and your own additions." },
  conciergeSub: { tr: "Ortamı ve damak zevkini söyle, sana özel bir kadeh önerelim.", en: "Tell us the setting and your palate; we'll pour something just for you." },
  barSub: { tr: "Evindeki şişeleri işaretle; neler yapabileceğini gösterelim.", en: "Tick the bottles you own; we'll show you what you can make." },
  glassSub: { tr: "Lüks barları evden ayıran detaylar: kristal, buz ve garnitür sanatı.", en: "The details that separate great bars from home: crystal, ice and the art of the garnish." },
  collectionSub: { tr: "Kaydettiğin ve yarattığın kokteyller, kişisel menün olarak.", en: "The cocktails you saved and created, as your personal menu." },
  all: { tr: "Tümü", en: "All" },
  classics: { tr: "Klasikler", en: "Classics" },
  allRecipes: { tr: "Tüm tarifler, arama ve filtreler", en: "All recipes, search and filters" },
  backToMenu: { tr: "Menüye dön", en: "Back to the menu" },
  search: { tr: "Ara…", en: "Search…" },
  explore: { tr: "Keşfet", en: "Explore" },
  // cocktail detail
  ingredients: { tr: "Malzemeler", en: "Ingredients" },
  method: { tr: "Hazırlanışı", en: "Method" },
  glass: { tr: "Bardak", en: "Glass" },
  ice: { tr: "Buz", en: "Ice" },
  garnish: { tr: "Garnitür", en: "Garnish" },
  origin: { tr: "Köken", en: "Origin" },
  family: { tr: "Aile", en: "Family" },
  descendsFrom: { tr: "Atası", en: "Descends from" },
  children: { tr: "Torunları", en: "Descendants" },
  save: { tr: "Koleksiyona ekle", en: "Save to collection" },
  saved: { tr: "Koleksiyonda", en: "Saved" },
  topWith: { tr: "üzerine", en: "top" },
  handful: { tr: "bir avuç", en: "a handful" },
  dash: { tr: "dash", en: "dash" },
  dashes: { tr: "dash", en: "dashes" },
  // cellar
  nose: { tr: "Burunda", en: "Nose" },
  palate: { tr: "Damakta", en: "Palate" },
  finish: { tr: "Bitiş", en: "Finish" },
  abv: { tr: "Alkol", en: "ABV" },
  swaps: { tr: "Yerine kullanılabilir", en: "Substitutes" },
  premium: { tr: "Premium öneri", en: "Premium pick" },
  usedIn: { tr: "Bu malzemeyle", en: "Made with this" },
  // flavour
  f_sweet: { tr: "Tatlı", en: "Sweet" },
  f_sour: { tr: "Ekşi", en: "Sour" },
  f_bitter: { tr: "Acı", en: "Bitter" },
  f_strong: { tr: "Güçlü", en: "Strong" },
  f_fresh: { tr: "Ferah", en: "Fresh" },
  f_aromatic: { tr: "Aromatik", en: "Aromatic" },
  // atelier
  name: { tr: "Kokteylin adı", en: "Cocktail name" },
  addIngredient: { tr: "Malzeme ekle", en: "Add ingredient" },
  balance: { tr: "Denge", en: "Balance" },
  tooSour: { tr: "Ekşi", en: "Tart" },
  tooSweet: { tr: "Tatlı", en: "Sweet" },
  balanced: { tr: "Dengeli", en: "Balanced" },
  finalAbv: { tr: "Son alkol oranı", en: "Final ABV" },
  volume: { tr: "Hacim", en: "Volume" },
  calories: { tr: "Kalori", en: "Calories" },
  dilution: { tr: "Buz suyu", en: "Dilution" },
  tipAcid: { tr: "Biraz tatlı kaçtı. Yaklaşık {ml} ml limon ekle.", en: "A touch sweet. Add about {ml} ml of lemon." },
  tipSugar: { tr: "Biraz ekşi kaçtı. Yaklaşık {ml} ml şurup ekle.", en: "A touch tart. Add about {ml} ml of syrup." },
  tipOk: { tr: "Kusursuz denge. Bir barmen gibi.", en: "Perfect balance. Like a pro." },
  tipStrong: { tr: "Çok güçlü. Biraz vermut ya da şurupla yumuşat.", en: "Very strong. Soften it with vermouth or syrup." },
  tipWeak: { tr: "Çok hafif. Ana içkiyi biraz artır.", en: "Very light. Add a little more of the base spirit." },
  styleSour: { tr: "Ekşi stil", en: "Sour style" },
  styleSpirit: { tr: "Sert stil", en: "Spirit-forward" },
  styleLong: { tr: "Uzun içim", en: "Long drink" },
  saveCreation: { tr: "İmzamı kaydet", en: "Save my signature" },
  createdSaved: { tr: "Koleksiyonuna eklendi.", en: "Added to your collection." },
  parentFamily: { tr: "Hangi aileden?", en: "Which family?" },
  emptyAtelier: { tr: "Başlamak için bir malzeme ekle ya da bir klasikten ilham al.", en: "Add an ingredient to begin, or start from a classic." },
  startFrom: { tr: "Bir klasikten başla", en: "Start from a classic" },
  remove: { tr: "Kaldır", en: "Remove" },
  // concierge
  setting: { tr: "Ortam", en: "Setting" },
  palateQ: { tr: "Damak", en: "Palate" },
  pour: { tr: "Kadehimi doldur", en: "Pour for me" },
  recommendations: { tr: "Sizin için seçtiklerimiz", en: "Our selection for you" },
  // bar
  canMake: { tr: "Şu an yapabileceklerin", en: "You can make now" },
  oneMissing: { tr: "Sadece bir malzeme eksik", en: "Just one ingredient away" },
  missing: { tr: "Eksik", en: "Missing" },
  nothingYet: { tr: "Henüz bir şey yok. Şişelerini işaretle.", en: "Nothing yet. Tick your bottles." },
  clear: { tr: "Temizle", en: "Clear" },
  // collection
  favourites: { tr: "Kaydedilenler", en: "Saved" },
  creations: { tr: "İmzalarım", en: "My Signatures" },
  printMenu: { tr: "Yazdır", en: "Print" },
  downloadPdf: { tr: "PDF menü indir", en: "Download PDF menu" },
  pdfBusy: { tr: "Menü hazırlanıyor…", en: "Preparing the menu…" },
  pdfError: { tr: "Menü hazırlanamadı. Bağlantını kontrol edip tekrar dene.", en: "The menu could not be prepared. Check your connection and try again." },
  emptyCollection: { tr: "Koleksiyonun henüz boş. Bir kokteyldeki ♡ işaretine dokun.", en: "Your collection is empty. Tap ♡ on any cocktail." },
  otherFamily: { tr: "başka aileye geçen torun", en: "descendant in another family" },
  yourBranches: { tr: "Senin dalların", en: "Your branches" },
  signature: { tr: "İmza", en: "Signature" },
  featured: { tr: "Bu akşamın önerisi", en: "Tonight's pour" },
  enterWorld: { tr: "Koleksiyonu keşfet", en: "Explore the collection" },
  footer: { tr: "Lütfen sorumlu için. 18 yaş ve üzeri içindir.", en: "Please drink responsibly. For adults of legal drinking age." },
  age: { tr: "18 yaşından büyük olduğumu onaylıyorum", en: "I confirm I am of legal drinking age" },
  // alcohol-free
  zeroMode: { tr: "Alkolsüz", en: "Alcohol-free" },
  zeroModeOn: { tr: "Alkolsüz mod açık: her tarif alkolsüz muadilleriyle gösteriliyor.", en: "Alcohol-free mode is on: every recipe is shown with zero-proof alternatives." },
  zeroToggle: { tr: "Alkolsüz modu aç / kapat", en: "Toggle alcohol-free mode" },
  original: { tr: "Orijinal", en: "Original" },
  zeroVersion: { tr: "Alkolsüz", en: "Alcohol-free" },
  insteadOf: { tr: "{name} yerine", en: "instead of {name}" },
  zeroNative: { tr: "Doğuştan alkolsüz", en: "Zero-proof original" },
  zeroNote: {
    tr: "Alkolsüz muadiller (0,0–0,5%) ile hazırlanır. Tadı orijinaline yakındır, birebir aynı değildir.",
    en: "Made with zero-proof alternatives (0.0–0.5%). Close to the original in taste, not identical.",
  },
  zeroShelf: { tr: "Alkolsüz 0%", en: "Zero-proof 0%" },
  // passport
  nav_passport: { tr: "Pasaport", en: "Passport" },
  nav_book: { tr: "Kokteyl Kitabı", en: "The Cocktail Book" },
  nav_party: { tr: "Parti Planlayıcı", en: "Party Planner" },
  nav_secret: { tr: "Haftanın Gizli Malzemesi", en: "The Secret of the Week" },
  bookSub: { tr: "Herkesin bildiği {n} kokteyl: hikâyeleri, tarifleri, kadehleri.", en: "{n} cocktails everyone knows: their stories, recipes and glasses." },
  openBook: { tr: "Kitabı aç", en: "Open the book" },
  contents: { tr: "İçindekiler", en: "Contents" },
  photoBy: { tr: "Fotoğraf:", en: "Photo:" },
  fullRecipe: { tr: "Tarifin tamamı ve denge", en: "Full recipe and balance" },
  passportTitle: { tr: "Kokteyl Pasaportu", en: "Cocktail Passport" },
  passportSub: { tr: "Dünyaları gezdikçe pasaportun damgalarla dolar. Her dünyada üç damga var; hepsini topla, altın mührü aç.", en: "Your passport fills with stamps as you travel the worlds. Three stamps in every world; collect them all to unlock the golden seal." },
  stamp_arrival: { tr: "Varış", en: "Arrival" },
  stamp_tasting: { tr: "Tadım", en: "Tasting" },
  stamp_master: { tr: "Usta", en: "Master" },
  hint_arrival: { tr: "Bu dünyaya gir.", en: "Enter this world." },
  hint_tasting: { tr: "Bu dünyanın imza kokteyllerinden birini koleksiyonuna ekle.", en: "Save one of this world's signature cocktails to your collection." },
  hint_master: { tr: "Dünyanın oyununu bitir ya da barında kendi kokteylini kaydet.", en: "Finish this world's game, or save your own cocktail at its bar." },
  stampEarned: { tr: "Pasaportuna damga basıldı", en: "Your passport has been stamped" },
  holder: { tr: "Pasaport sahibi", en: "Holder" },
  namePlaceholder: { tr: "Adını yaz", en: "Write your name" },
  nationality: { tr: "Uyruk", en: "Nationality" },
  nationalityValue: { tr: "Kokteyl Dünyaları", en: "The Cocktail Worlds" },
  issued: { tr: "Veriliş tarihi", en: "Date of issue" },
  passportNo: { tr: "Pasaport No", en: "Passport No" },
  worldsVisited: { tr: "Gezilen dünya", en: "Worlds visited" },
  stampsCount: { tr: "Damga", en: "Stamps" },
  visa: { tr: "Vize", en: "Visa" },
  sealTitle: { tr: "Dünya Gezgini", en: "World Traveller" },
  sealLocked: { tr: "Dokuz dünyadaki 27 damganın hepsini topla; bu altın mühür pasaportuna basılsın.", en: "Collect all 27 stamps across the nine worlds and this golden seal will be pressed into your passport." },
  sealDone: { tr: "Dokuz dünyanın hepsini gezdin, her barda içtin, her oyunu bitirdin. Artık bir Dünya Gezginisin.", en: "You have travelled all nine worlds, drunk at every bar and finished every game. You are a World Traveller." },
  goWorld: { tr: "Bu dünyaya git", en: "Travel here" },
  prevPage: { tr: "Önceki sayfa", en: "Previous page" },
  nextPage: { tr: "Sonraki sayfa", en: "Next page" },
  offlineTitle: { tr: "Bağlantı yok, bar açık", en: "No connection, the bar is open" },
  offlineSub: { tr: "Bu sayfa daha önce açılmamış. Daha önce gezdiğin sayfalar, Atelier, oyunlar ve müzik internetsiz de çalışır.", en: "This page was never opened before. The pages you have visited, the Atelier, the games and the music all work without the internet." },
  offlineKept: { tr: "Yanında olan tarifler", en: "Recipes you have with you" },
  offlineMake: { tr: "Çevrimdışı için hazırla", en: "Make it work offline" },
  offlineReady: { tr: "Çevrimdışı hazır", en: "Ready offline" },
  offlineSaving: { tr: "Sayfalar kaydediliyor · {done}/{total}", en: "Saving pages · {done}/{total}" },
  offlineNow: { tr: "Çevrimdışısın: kayıtlı sayfalar açık, paylaşım kartı ve PDF bağlantı gelince.", en: "You are offline: saved pages are open; share cards and PDFs when you are back." },
  bookStory: { tr: "Hikâyesi", en: "The story" },
  bookMethod: { tr: "Adım adım", en: "Step by step" },
  bookVariations: { tr: "Varyasyonlar", en: "Variations" },
  bookTip: { tr: "Barmenin notu", en: "The bartender's note" },
  dice: { tr: "Şansına", en: "Surprise me" },
  diceHint: { tr: "Rastgele ama dengeli bir kokteyl: bu dünyanın şişeleri ve senin barın öncelikli.", en: "A random but balanced cocktail: this world's bottles and your bar come first." },
  whyTitle: { tr: "Neden işe yarıyor?", en: "Why it works" },
  // weekly secret ingredient
  secretTitle: { tr: "Haftanın Gizli Malzemesi", en: "The Secret of the Week" },
  secretSub: { tr: "Her pazartesi mühürlü bir zarf gelir. İçinde bir malzeme ve bir görev var: onunla kendi imzanı yarat, haftanın mührünü pasaportuna bas.", en: "Every Monday a sealed envelope arrives. Inside: one ingredient and a task. Make your own signature with it and press the week's seal into your passport." },
  secretDays: { tr: "yeni zarfa {n} gün", en: "{n} days to the next envelope" },
  secretLastDay: { tr: "yarın yeni zarf geliyor", en: "a new envelope arrives tomorrow" },
  secretClues: { tr: "Üç ipucu", en: "Three clues" },
  secretBreak: { tr: "Mührü kır", en: "Break the seal" },
  secretChallenge: { tr: "Haftanın görevi", en: "This week's task" },
  secretTask: { tr: "{bar} tezgâhında içinde {name} olan bir imza kokteyl yarat ve kaydet. Mühür pasaportuna basılır.", en: "At the counter of {bar}, create and save a signature cocktail with {name} in it. The seal goes into your passport." },
  secretGo: { tr: "Tezgâha geç", en: "Go to the counter" },
  secretDone: { tr: "Bu haftanın mührü senin. Pazartesi yeni bir zarf gelecek.", en: "This week's seal is yours. A new envelope comes on Monday." },
  secretDrinks: { tr: "Onunla yapılanlar", en: "Made with it" },
  secretPast: { tr: "Önceki mühürlerin", en: "Your earlier seals" },
  secretShelf: { tr: "Haftanın gizli malzemesi rafta: {name}", en: "The secret of the week is on the shelf: {name}" },
  secretShow: { tr: "Rafı göster", en: "Show the shelf" },
  secretSealed: { tr: "Haftanın mührü basıldı", en: "The week's seal is pressed" },
  secretSeals: { tr: "Gizli malzeme mühürleri", en: "Secret ingredient seals" },
  secretNone: { tr: "Henüz mühür yok. Her hafta gizli malzemeyle bir imza yarat, mühürler bu sayfayı doldursun.", en: "No seals yet. Make a signature with each week's secret and the seals will fill this page." },
  secretTeaser: { tr: "Mühürlü zarf seni bekliyor", en: "A sealed envelope is waiting for you" },
  secretOpen: { tr: "Zarfı aç", en: "Open the envelope" },
  // recipe sharing
  share: { tr: "Paylaş", en: "Share" },
  shareTitle: { tr: "Tarifi paylaş", en: "Share the recipe" },
  shareSub: { tr: "Kart, bu dünyanın kıyafetiyle gider: bağlantıyı gönder ya da kartı indir.", en: "The card travels dressed in this world: send the link or download the card." },
  shareText: { tr: "{name} · Garnish'te tarifi:", en: "{name} · the recipe on Garnish:" },
  shareCardAlt: { tr: "{name} tarif kartı", en: "{name} recipe card" },
  shareLink: { tr: "Paylaşım bağlantısı", en: "Share link" },
  copyLink: { tr: "Bağlantıyı kopyala", en: "Copy link" },
  copied: { tr: "Kopyalandı", en: "Copied" },
  shareVia: { tr: "Gönder…", en: "Send…" },
  downloadCard: { tr: "Kartı indir", en: "Download card" },
  cardFormat: { tr: "Kart biçimi", en: "Card format" },
  cardWide: { tr: "Yatay", en: "Landscape" },
  cardTall: { tr: "Dikey · hikâye", en: "Portrait · story" },
  shareCreationNote: { tr: "İmzan yalnızca bu tarayıcıda yaşıyor; bağlantı tarifin kendisini taşır. Pasaportuna adını yazdıysan kartta imzan olarak görünür.", en: "Your signature lives only in this browser, so the link carries the recipe itself. If you wrote your name in the passport, it appears on the card as your signature." },
  sharedBy: { tr: "{name} bu tarifi seninle paylaştı", en: "{name} shared this recipe with you" },
  sharedFriend: { tr: "Bir dost bu tarifi seninle paylaştı", en: "A friend shared this recipe with you" },
  sharedFrom: { tr: "{world} dünyasında dökülmüş.", en: "Poured in the {world} world." },
  addToMine: { tr: "İmzalarıma ekle", en: "Add to my signatures" },
  sharedMissing: { tr: "Bu paylaşım bağlantısı okunamadı.", en: "This share link could not be read." },
  // seasons (src/lib/seasons.ts)
  nav_season: { tr: "Mevsim", en: "The season" },
  nav_journal: { tr: "Defter", en: "Journal" },
  journalSub: { tr: "Kaydettiğin içkiler, kendi imzaların ve yol boyunca kazandıkların: hepsi bu defterde.", en: "The drinks you saved, the signatures you made and what you earned along the way, all in this journal." },
  journalMarks: { tr: "Rozetler ve damgalar", en: "Badges and stamps" },
  journalBadges: { tr: "Rozet ve mühür", en: "Badges and seals" },
  journalPrint: { tr: "Basılı menü ve PDF", en: "Printed menu and PDF" },
  journalNoSaved: { tr: "Henüz kaydettiğin bir içki yok. Bir tarifteki ♡ işaretine dokun, buraya gelsin.", en: "No saved drinks yet. Tap ♡ on any recipe and it comes here." },
  journalBrowse: { tr: "Tariflere bak", en: "Browse the recipes" },
  journalNoOwn: { tr: "Kendi kokteylini Atölye'de tasarla; kaydettiğin her imza burada durur.", en: "Design your own cocktail in the Atelier; every signature you save is kept here." },
  journalNoMarks: { tr: "Dünyalara girdikçe damgalar, mevsim içkileriyle rozetler, haftanın gizli malzemesiyle mühürler gelir.", en: "Stamps come as you enter the worlds, badges with the season's drinks, seals with the secret of the week." },
  make: { tr: "Yap", en: "Make it" },
  tasteProfile: { tr: "Tat profili", en: "Taste profile" },
  seasonMenu: { tr: "Mevsimin menüsü", en: "The season's menu" },
  seasonOpen: { tr: "Menüyü aç", en: "Open the menu" },
  seasonDays: { tr: "{n} gün kaldı", en: "{n} days left" },
  seasonLastDay: { tr: "Son gün", en: "The last day" },
  seasonNewYear: { tr: "Yeni yıla {n} gün", en: "{n} days to the new year" },
  seasonNewYearEve: { tr: "Bu gece yeni yıl", en: "The new year is tonight" },
  seasonNewYearDay: { tr: "Mutlu yıllar", en: "Happy New Year" },
  seasonHost: { tr: "Ev sahibinden", en: "From your host" },
  seasonTask: { tr: "Rozet", en: "The badge" },
  seasonEarned: { tr: "Rozet senin. Her yılın rozeti bu sayfada saklanır.", en: "The badge is yours. Every year's badge is kept on this page." },
  seasonBadgeToast: { tr: "Mevsim rozeti işlendi", en: "Season badge earned" },
  seasonClosed: { tr: "Bu mevsim kapandı. {name} {n} gün sonra yeniden açılıyor; tarifler burada.", en: "This season is over. {name} opens again in {n} days; the recipes are here." },
  seasonPoster: { tr: "Mevsimin afişi", en: "The season's poster" },
  seasonZero: { tr: "Alkolsüz", en: "Alcohol-free" },
} as const;

export type UIKey = keyof typeof dict;
export const tr = (lang: Lang, key: UIKey, vars?: Record<string, string | number>) => {
  let s: string = dict[key][lang];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
};

export const METHOD_STEPS: Record<string, { tr: string[]; en: string[] }> = {
  shake: {
    tr: ["Malzemeleri shaker'a koy.", "Buzla doldur ve 12 saniye sert çalkala.", "İnce süzgeçten geçirerek soğutulmuş bardağa süz."],
    en: ["Add the ingredients to a shaker.", "Fill with ice and shake hard for 12 seconds.", "Double-strain into a chilled glass."],
  },
  dryshake: {
    tr: ["Malzemeleri buzsuz shaker'a koy ve 10 saniye çalkala (dry shake).", "Buz ekle ve 12 saniye daha sert çalkala.", "İnce süzgeçten geçirerek bardağa süz; köpüğün oturmasını bekle."],
    en: ["Add the ingredients to a shaker without ice and shake for 10 seconds (dry shake).", "Add ice and shake hard for 12 more seconds.", "Double-strain into the glass and let the foam settle."],
  },
  stir: {
    tr: ["Malzemeleri karıştırma bardağına koy.", "Buzla doldur ve bar kaşığıyla 30 saniye karıştır.", "Soğutulmuş bardağa süz."],
    en: ["Add the ingredients to a mixing glass.", "Fill with ice and stir with a bar spoon for 30 seconds.", "Strain into a chilled glass."],
  },
  build: {
    tr: ["Bardağı buzla doldur.", "Malzemeleri sırayla doğrudan bardağa ekle, köpüklüleri en son.", "Bar kaşığıyla nazikçe bir kez karıştır."],
    en: ["Fill the glass with ice.", "Add the ingredients directly to the glass, sparkling ones last.", "Give one gentle stir with a bar spoon."],
  },
  blend: {
    tr: ["Malzemeleri bir avuç buzla blender'a koy.", "Pürüzsüz olana kadar 15 saniye çek.", "Bardağa dök."],
    en: ["Add the ingredients to a blender with a scoop of ice.", "Blend for 15 seconds until smooth.", "Pour into the glass."],
  },
  swizzle: {
    tr: ["Malzemeleri bardağa koy ve kırık buzla doldur.", "Swizzle çubuğunu avuçlarının arasında hızla döndürerek bardak buğulanana kadar karıştır.", "Üzerine biraz daha kırık buz ekle."],
    en: ["Add the ingredients to the glass and fill with crushed ice.", "Spin a swizzle stick between your palms until the glass frosts.", "Top with more crushed ice."],
  },
};

/** Built drinks served without ice (Kir Royal, Champagne Cocktail): the glass is chilled, not filled with ice. */
const BUILD_NEAT = {
  tr: ["Bardağı önceden soğut.", "Malzemeleri sırayla doğrudan bardağa ekle, köpüklüleri en son.", "Gerekirse bar kaşığıyla bir kez, nazikçe karıştır."],
  en: ["Chill the glass first.", "Add the ingredients directly to the glass, sparkling ones last.", "If it needs it, one gentle stir with a bar spoon."],
};
/** Hot drinks (toddy glass): a warmed glass, steaming but never boiled. */
const HOT_STEPS = {
  tr: ["Kadehi sıcak suyla ısıt, suyu dök.", "Malzemeleri ısınmış kadehe ekle; sıcak olanlar buğulu olsun ama kaynamasın.", "Bir kez karıştır, hemen servis et."],
  en: ["Warm the glass with hot water, then empty it.", "Add the ingredients to the warmed glass; the hot ones should steam but never boil.", "Stir once and serve at once."],
};
export const HOT_ICE = { tr: "Buzsuz, sıcak servis", en: "No ice, served hot" };
export const isHot = (c: { glass: string; hot?: boolean }) => !!c.hot || c.glass === "toddy";

/** The steps a drink's page shows: its method's, unless it is hot or built without ice. */
export function stepsFor(c: { method: string; ice: string; glass: string; hot?: boolean }, lang: Lang): string[] {
  if (isHot(c)) return HOT_STEPS[lang];
  if (c.method === "build" && c.ice === "none") return BUILD_NEAT[lang];
  return (METHOD_STEPS[c.method] ?? METHOD_STEPS.build)[lang];
}

export const GLASS_LABEL: Record<string, { tr: string; en: string }> = {
  coupe: { tr: "Coupe", en: "Coupe" },
  martini: { tr: "Martini bardağı", en: "Martini glass" },
  rocks: { tr: "Rocks (Old Fashioned)", en: "Rocks (Old Fashioned)" },
  highball: { tr: "Highball", en: "Highball" },
  flute: { tr: "Flüt", en: "Flute" },
  nicknora: { tr: "Nick & Nora", en: "Nick & Nora" },
  mug: { tr: "Bakır kupa", en: "Copper mug" },
  tiki: { tr: "Tiki kupası", en: "Tiki mug" },
  wine: { tr: "Şarap kadehi", en: "Wine glass" },
  fincan: { tr: "Zarflı kahve fincanı", en: "Turkish coffee cup" },
  istikan: { tr: "İnce belli çay bardağı", en: "Tulip tea glass" },
  raki: { tr: "Rakı kadehi", en: "Rakı glass" },
  ochoko: { tr: "Ochoko sake kâsesi", en: "Ochoko sake cup" },
  masu: { tr: "Hinoki masu", en: "Hinoki masu box" },
  teacup: { tr: "Porselen fincan", en: "Porcelain teacup" },
  orb: { tr: "Küre kadeh", en: "Orb glass" },
  beaker: { tr: "Beher", en: "Beaker" },
  flask: { tr: "Balon joje", en: "Round-bottom flask" },
  coconut: { tr: "Hindistan cevizi", en: "Coconut shell" },
  pineapple: { tr: "Ananas", en: "Hollowed pineapple" },
  ryumka: { tr: "Buzlu ryumka", en: "Frosted ryumka" },
  kuksa: { tr: "Huş kuksa", en: "Birch kuksa" },
  iceglass: { tr: "Buzdan bardak", en: "Glass of ice" },
  kylix: { tr: "Kylix (Yunan kadehi)", en: "Kylix (Greek cup)" },
  terracotta: { tr: "Terakota kupa", en: "Terracotta cup" },
  toddy: { tr: "Sıcak içki kadehi", en: "Toddy glass" },
};

/** Vessels that belong to a world: shown first in that world's bar. */
export const WORLD_VESSELS: Record<string, string[]> = {
  maison: ["coupe", "nicknora", "flute"],
  anatolia: ["fincan", "istikan", "raki"],
  sakura: ["ochoko", "masu"],
  jazz: ["teacup", "coupe"],
  cosmos: ["orb"],
  alchemist: ["beaker", "flask"],
  tiki: ["coconut", "pineapple", "tiki"],
  boreal: ["ryumka", "kuksa", "iceglass"],
  riviera: ["wine", "kylix", "terracotta"],
};
export const SPECIAL_VESSELS = ["fincan", "istikan", "raki", "ochoko", "masu", "teacup", "orb", "beaker", "flask", "coconut", "pineapple", "ryumka", "kuksa", "iceglass", "kylix", "terracotta"];

export const ICE_LABEL: Record<string, { tr: string; en: string }> = {
  none: { tr: "Buzsuz (soğutulmuş bardak)", en: "Up (chilled glass)" },
  cube: { tr: "Küp buz", en: "Ice cubes" },
  sphere: { tr: "Kristal buz küresi", en: "Clear ice sphere" },
  crushed: { tr: "Kırık buz", en: "Crushed ice" },
  collins: { tr: "Uzun buz sütunu", en: "Collins spear" },
};

/** lang for a name that is the same in both languages (an English or foreign proper name).
 * Turkish uppercase would otherwise turn its i into İ ("MARTİNİ"). */
export const nameLang = (l: L): "en" | undefined => (l.tr === l.en ? "en" : undefined);

export function formatAmount(ml: number, lang: Lang, top?: boolean, ingCategory?: string) {
  if (ml === 0) return lang === "tr" ? "bir avuç" : "a handful";
  if (ingCategory === "bitters" || (ml <= 3 && ingCategory !== "citrus")) {
    const d = Math.round(ml);
    return lang === "tr" ? `${d} dash` : `${d} dash${d > 1 ? "es" : ""}`;
  }
  const s = `${Number.isInteger(ml) ? ml : ml.toFixed(1)} ml`;
  return top ? (lang === "tr" ? `${s} (üzerine)` : `top ${s}`) : s;
}
