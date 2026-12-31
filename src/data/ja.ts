import type { WorldId } from "@/core/types";

/**
 * Sakura's oshinagaki writes every drink in Japanese, top to bottom (the Latin
 * name sits level beneath it). Since every recipe is on every world's menu
 * (roadmap 0.5), every drink has a Japanese name: katakana for names that travel
 * as they are, a translation where the name means something (Henna Night → ヘナの夜).
 * Search also reads these, so a Japanese name finds its drink.
 */
export const JA: Record<string, string> = {
  // classics
  martini: "ドライ・マティーニ", negroni: "ネグローニ", "old-fashioned": "オールド・ファッションド", manhattan: "マンハッタン", daiquiri: "ダイキリ",
  margarita: "マルガリータ", "whiskey-sour": "ウイスキー・サワー", gimlet: "ギムレット", mojito: "モヒート", "moscow-mule": "モスコー・ミュール",
  "aperol-spritz": "アペロール・スプリッツ", "french-75": "フレンチ75", boulevardier: "ブールヴァルディエ", sidecar: "サイドカー",
  paloma: "パロマ", "espresso-martini": "エスプレッソ・マティーニ", americano: "アメリカーノ", "tom-collins": "トム・コリンズ",
  "shirley-temple": "シャーリー・テンプル", pussyfoot: "プッシーフット", "lime-rickey": "ライム・リッキー",
  // more classics (content wave 1.7)
  cosmopolitan: "コスモポリタン", caipirinha: "カイピリーニャ", "bloody-mary": "ブラッディ・メアリー", "pisco-sour": "ピスコ・サワー",
  "mint-julep": "ミント・ジュレップ", "white-russian": "ホワイト・ルシアン", bellini: "ベリーニ", "clover-club": "クローバー・クラブ",
  penicillin: "ペニシリン", "paper-plane": "ペーパー・プレーン", "dark-n-stormy": "ダーク・アンド・ストーミー", "brandy-alexander": "ブランデー・アレキサンダー",
  "black-russian": "ブラック・ルシアン", "rob-roy": "ロブ・ロイ", "rusty-nail": "ラスティ・ネイル", godfather: "ゴッドファーザー",
  "vieux-carre": "ヴュー・カレ", martinez: "マルティネス", tuxedo: "タキシード", bamboo: "バンブー", adonis: "アドニス", stinger: "スティンガー",
  toronto: "トロント", "oaxaca-old-fashioned": "オアハカ・オールド・ファッションド", "el-presidente": "エル・プレジデンテ",
  "negroni-sbagliato": "ネグローニ・スバリアート", "hemingway-daiquiri": "ヘミングウェイ・ダイキリ", "jack-rose": "ジャック・ローズ",
  bramble: "ブランブル", "gold-rush": "ゴールド・ラッシュ", "brown-derby": "ブラウン・ダービー", "amaretto-sour": "アマレット・サワー",
  "ward-eight": "ウォード・エイト", "monkey-gland": "モンキー・グランド", "tommys-margarita": "トミーズ・マルガリータ", "old-cuban": "オールド・キューバン",
  "queens-park-swizzle": "クイーンズ・パーク・スウィズル", "naked-and-famous": "ネイキッド・アンド・フェイマス", "between-the-sheets": "ビトウィーン・ザ・シーツ",
  "lemon-drop": "レモン・ドロップ", "french-martini": "フレンチ・マティーニ", "blood-and-sand": "ブラッド・アンド・サンド", grasshopper: "グラスホッパー",
  "gin-tonic": "ジン・トニック", "cuba-libre": "キューバ・リブレ", "gin-fizz": "ジン・フィズ", "gin-gin-mule": "ジン・ジン・ミュール",
  "singapore-sling": "シンガポール・スリング", "long-island-iced-tea": "ロングアイランド・アイスティー", "horses-neck": "ホーセズ・ネック",
  garibaldi: "ガリバルディ", mimosa: "ミモザ", "tequila-sunrise": "テキーラ・サンライズ", "salty-dog": "ソルティ・ドッグ",
  "sherry-cobbler": "シェリー・コブラー", hurricane: "ハリケーン", "planters-punch": "プランターズ・パンチ",
  jasmine: "ジャスミン", "gin-basil-smash": "ジン・バジル・スマッシュ", "division-bell": "ディビジョン・ベル", "red-hook": "レッド・フック",
  "little-italy": "リトル・イタリー", siesta: "シエスタ", "ti-punch": "ティ・パンチ", "corn-n-oil": "コーン・アンド・オイル", kir: "キール",
  "tinto-de-verano": "ティント・デ・ベラーノ", sangria: "サングリア", "irish-coffee": "アイリッシュ・コーヒー", "sloe-gin-fizz": "スロー・ジン・フィズ",
  enzoni: "エンツォーニ", "pink-gin": "ピンク・ジン",
  "virgin-mary": "ヴァージン・メアリー", nojito: "ノヒート", cinderella: "シンデレラ", "roy-rogers": "ロイ・ロジャース", "arnold-palmer": "アーノルド・パーマー",
  "virgin-colada": "ヴァージン・コラーダ", "espresso-tonic": "エスプレッソ・トニック", "agua-de-sandia": "西瓜のアグア・フレスカ", "agua-de-jamaica": "ハイビスカスのアグア・フレスカ",
  limonana: "リモナナ", "mango-lassi": "マンゴー・ラッシー", "lemon-lime-bitters": "レモン・ライム・ビターズ", nogroni: "ノグローニ",
  "cucumber-cooler": "胡瓜クーラー", "kombucha-spritz": "コンブチャ・スプリッツ", "nimbu-soda": "ニンブー・ソーダ", "peach-iced-tea": "ピーチ・アイスティー",
  "ginger-mule": "ジンジャー・ミュール",
  // Sakura
  "japanese-highball": "ハイボール", "hanami-sour": "花見サワー", "yuzu-whisky-sour": "柚子ウイスキーサワー", "matcha-fizz": "抹茶フィズ",
  "umeshu-spritz": "梅酒スプリッツ", saketini: "サケティーニ", "matcha-tonic": "抹茶トニック", "haru-soda": "春ソーダ",
  // Maison
  vesper: "ヴェスパー", "hanky-panky": "ハンキー・パンキー", "white-lady": "ホワイト・レディ", bijou: "ビジュー", diamant: "ディアマン", "faux-martini": "フォー・マティーニ",
  // Anatolia
  "nar-sumak-sour": "ヘナの夜", "antep-old-fashioned": "ゼウグマ", "sakiz-martini": "チェシメの夕べ", "kahve-fali": "珈琲占い",
  "gul-raki-highball": "獅子の乳", "adana-mary": "タシュキョプリュ", "visne-smash": "祖母のジャム", "kizilcik-sour": "フドレルレズ", "nar-serbeti": "チューリップ時代",
  // Cosmos
  nebula: "星雲", "event-horizon": "事象の地平線", supernova: "超新星", andromeda: "アンドロメダ", orion: "オリオン", stardust: "星屑", "dark-matter": "暗黒物質",
  // Jazz
  "bees-knees": "ビーズ・ニーズ", aviation: "アビエーション", "mary-pickford": "メアリー・ピックフォード", southside: "サウスサイド", sazerac: "サゼラック",
  teetotaler: "ティートータラー", "dry-agent": "ドライ・エージェント",
  // Alchemist
  "last-word": "ラスト・ワード", "corpse-reviver": "コープス・リバイバー2", "trinidad-sour": "トリニダード・サワー", "death-afternoon": "午後の死",
  "chartreuse-swizzle": "シャルトリューズ・スウィズル", "elixir-of-life": "命の霊薬", "night-tincture": "夜のチンキ",
  // Tiki
  "mai-tai": "マイタイ", "pina-colada": "ピニャ・コラーダ", "jungle-bird": "ジャングル・バード", painkiller: "ペインキラー", zombie: "ゾンビ",
  "lagoon-cooler": "ラグーン・クーラー", "hibiscus-moon": "ハイビスカスの月",
  // Boreal
  aurora: "オーロラ", taiga: "タイガ", "lingon-sour": "リンゴン・サワー", "midnight-sun": "白夜", glogg: "グロッグ", "lingon-fizz": "リンゴン・フィズ", "birch-spring": "白樺の春",
  // Riviera
  "limoncello-spritz": "リモンチェッロ・スプリッツ", "kir-royal": "キール・ロワイヤル", mauresque: "モレスク", hugo: "ヒューゴ", "basilico-smash": "バジリコ・スマッシュ",
  "aegean-garden": "エーゲの庭", "verjus-spritz": "ヴェルジュ・スプリッツ", "chinotto-rosmarino": "キノット＆ローズマリー",
  // more signatures (content wave 1.7)
  "champs-elysees": "シャンゼリゼ", chrysanthemum: "菊", "twentieth-century": "トゥエンティース・センチュリー", "bobby-burns": "ボビー・バーンズ",
  "pegu-club": "ペグー・クラブ", "old-pal": "オールド・パル", "salon-rose": "ばら色のサロン",
  kapadokya: "カッパドキアの葡萄畑", "misir-carsisi": "スパイス・バザール", "kasim-ayvasi": "十一月のマルメロ", bozcaada: "ボズジャアダ",
  lokum: "ロクム", rize: "リゼ", "dut-bahcesi": "桑の果樹園",
  comet: "彗星", moondust: "月の塵", saturn: "サターン", pulsar: "パルサー", venus: "金星", "red-planet": "赤い惑星", "light-year": "光年",
  scofflaw: "スコフロー", bronx: "ブロンクス", "satans-whiskers": "サタンズ・ウィスカーズ", "hotel-nacional": "ホテル・ナシオナル・スペシャル",
  "twelve-mile-limit": "十二マイル・リミット", seelbach: "シールバック", bathtub: "ドライ・バスタブ",
  aoba: "青葉", "yuzu-chuhai": "柚子酎ハイ", tsuki: "月", kintsugi: "金継ぎ", momiji: "紅葉", yozakura: "夜桜", natsu: "夏",
  "widows-kiss": "ウィドウズ・キス", alaska: "アラスカ", "white-negroni": "ホワイト・ネグローニ", "philosophers-stone": "賢者の石",
  nigredo: "ニグレド", albedo: "アルベド", "rosemary-still": "ローズマリーの蒸留器",
  "navy-grog": "ネイビー・グロッグ", "fog-cutter": "フォグ・カッター", scorpion: "スコーピオン", "three-dots": "スリー・ドッツ・アンド・ア・ダッシュ",
  "missionarys-downfall": "ミッショナリーズ・ダウンフォール", "test-pilot": "テスト・パイロット", "tapa-punch": "タパ・パンチ",
  "rye-field": "ライ麦畑", "polar-night": "極夜", fjord: "フィヨルド", "amber-coast": "琥珀の海岸", gzhel: "グジェリ", szarlotka: "シャルロトカ",
  oblepikha: "シーバックソーン・ティー",
  bicicletta: "ビチクレッタ", "lavender-field": "ラベンダー畑", calabria: "カラブリア", cardinale: "カルディナーレ", rossini: "ロッシーニ",
  tomate: "トマト", "fig-leaf": "無花果の葉",
  // Yılbaşı (正月)
  "nar-royale": "ザクロ・ロワイヤル", "champagne-cocktail": "シャンパン・カクテル", "sicak-sarap": "ホットワイン", "cayli-toddy": "紅茶トディ",
  "buyuk-ikramiye": "大当たり", "geri-sayim": "カウントダウン", "kar-tanesi": "雪の結晶", "mandalina-gazozu": "みかんソーダ",
  "tarcinli-elma": "シナモン林檎", "kis-isiltisi": "冬の輝き",
  // the shot bar (ショット)
  "b-52": "B-52", "baby-guinness": "ベビー・ギネス", "irish-flag": "アイルランドの旗", "mexican-flag": "メキシコの旗",
  "pousse-cafe": "プース・カフェ", "angels-tip": "エンジェル・ティップ", "mini-beer": "ミニ・ビール", boyarsky: "ボヤルスキー",
  kamikaze: "カミカゼ", "lemon-drop-shot": "レモン・ドロップ・ショット", "purple-hooter": "パープル・フーター", "woo-woo": "ウー・ウー",
  "melon-ball": "メロン・ボール", "alabama-slammer": "アラバマ・スラマー", "green-tea-shot": "緑茶ショット", "chocolate-cake-shot": "チョコレートケーキ",
  "apple-pie-shot": "アップルパイ", "scooby-snack": "スクービー・スナック", "oatmeal-cookie": "オートミール・クッキー", "caffe-corretto": "カフェ・コレット",
  "mavi-saat": "青の時間", "tiramisu-shot": "ティラミス", "zencefil-shot": "生姜ショット", "kizilcik-shot": "山茱萸ショット",
  // beer, coffee, wine (麦酒・珈琲・葡萄酒)
  "michelada": "ミチェラーダ", "radler": "ラドラー", "shandy-gaff": "シャンディ・ガフ", "black-velvet": "ブラック・ベルベット",
  "beermosa": "ビアモーサ", "lagerita": "ラガリータ", "beers-knees": "ビアーズ・ニーズ", "berliner-weisse": "ベルリーナー・ヴァイセ",
  "monaco": "モナコ", "spaghett": "スパゲット", "kir-normand": "キール・ノルマン", "stone-fence": "ストーン・フェンス",
  "carajillo": "カラヒージョ", "revolver": "リボルバー", "spanish-coffee": "スパニッシュ・コーヒー", "cafe-brulot": "カフェ・ブリュロ",
  "pharisaer": "ファリゼーア", "mudslide": "マッドスライド", "ca-phe-sua-da": "ベトナム・アイスコーヒー", "cafe-bombon": "カフェ・ボンボン",
  "mazagran": "マサグラン", "freddo-espresso": "フレッド・エスプレッソ", "new-york-sour": "ニューヨーク・サワー", "kalimotxo": "カリモーチョ",
  "rebujito": "レブヒート", "porto-tonico": "ポルト・トニック", "sangria-blanca": "白いサングリア", "claret-cup": "クラレット・カップ",
  "spritzer": "スプリッツァー", "airmail": "エアメール", "russian-spring-punch": "ロシアン・スプリング・パンチ", "twinkle": "トゥインクル",
  "up-to-date": "アップ・トゥ・デイト", "vermut-sifon": "ベルモット・ソーダ", "smoking-bishop": "スモーキング・ビショップ",
  // Sıfır Ocak, Sevgililer (禁酒の一月・恋人の日)
  "ilk-gun": "一日目", "kuru-ocak": "ドライ・ジャニュアリー", "kis-bahcesi": "冬の庭", "sifir-spritz": "ゼロ・スプリッツ", "nar-serinligi": "柘榴クーラー",
  "yavas-baslangic": "ゆっくりした朝", "beyaz-sayfa": "白い頁", "sabah-kosusu": "朝の走り", "erken-yatan": "早寝", "otuz-birinci-gun": "三十一日目",
  "ask-mektubu": "恋文", "pembe-kopuk": "ピンク・フィズ", "kadife": "赤い天鵞絨", "kalp-atisi": "鼓動", "subat-gecesi": "二月の夜",
  "ilk-dans": "最初の踊り", "eski-mektuplar": "古い手紙", "ilk-bulusma": "初めての逢瀬", "gul-serbeti": "薔薇のシャルバット", "iki-kasik": "二本の匙",
};

/** Section titles on Sakura's menu. */
export const JA_SECTION = { signature: "花見の品", own: "私の一杯", classics: "定番", shots: "ショット", guests: "客の品" };

/** The other worlds, as Sakura's menu names them under "客の品" (from the guest bars). */
export const JA_WORLD: Record<WorldId, string> = {
  maison: "メゾン",
  anatolia: "アナトリア",
  cosmos: "宇宙",
  jazz: "ジャズ",
  sakura: "桜",
  alchemist: "錬金術",
  tiki: "ティキ",
  boreal: "北方",
  riviera: "リヴィエラ",
};
