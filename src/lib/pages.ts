import type { L } from "@/core/types";
import type { UIKey } from "@/lib/ui";

/**
 * Every page, in the three groups of the Garnish menu (GarnishMenu.tsx). The same lines give
 * each page its title and description for search engines (pageMeta in serverPrefs.ts).
 */
export type Item = [href: string, key: UIKey, sub: L];
const l = (tr: string, en: string): L => ({ tr, en });

export const GROUPS: { title: L; items: Item[] }[] = [
  {
    title: l("Bar", "The bar"),
    items: [
      ["/cocktails", "nav_cocktails", l("Bu dünyanın menüsü, her dünyanın tarifleri", "This world's menu, every world's recipes")],
      ["/season", "nav_season", l("Mevsimin menüsü, kartı ve rozeti", "The season's menu, card and badge")],
      ["/takvim", "nav_advent", l("31 kapı, her gün bir sürpriz", "31 doors, a surprise every day")],
      ["/book", "nav_book", l("Herkesin bildiği klasikler", "The classics everyone knows")],
      ["/shot", "nav_shot", l("Küçük kadehler ve katman hesaplayıcı", "Small glasses and the layer calculator")],
      ["/rehber", "nav_guide", l("Stiller, dereceler ve masadakine göre öneri", "Styles, temperatures and what suits the table")],
      ["/atelier", "nav_atelier", l("Kendi kokteylini yap", "Make your own cocktail")],
      ["/bar", "nav_bar", l("Evdeki şişelerle ne yapılır", "What your bottles can make")],
      ["/party", "nav_party", l("Kalabalığa toplu tarif ve alışveriş listesi", "Batches and a shopping list for a crowd")],
    ],
  },
  {
    title: l("Keşif", "Discover"),
    items: [
      ["/cellar", "nav_cellar", l("227 malzeme, tadım notlarıyla", "227 ingredients, with tasting notes")],
      ["/lineage", "nav_lineage", l("Kokteyllerin soy ağacı", "The family tree of cocktails")],
      ["/glass-ice", "nav_glass", l("Kadeh, buz ve garnitür", "Glass, ice and garnish")],
      ["/fal", "nav_fal", l("Üç soru, bir kart: bu akşamın içkisi", "Three questions, one card: tonight's drink")],
      ["/concierge", "nav_concierge", l("Ruh haline göre öneri", "A suggestion for your mood")],
      ["/secret", "nav_secret", l("Sarılı ve mühürlü bir şişe, her pazartesi yenisi", "A wrapped and sealed bottle, a new one every Monday")],
    ],
  },
  {
    title: l("Yolculuk", "The journey"),
    items: [
      ["/defter", "nav_journal", l("Kaydettiklerin, imzaların ve rozetlerin", "Your saved drinks, signatures and badges")],
      ["/worlds", "nav_worlds", l("Başka bir dünyaya geç", "Travel to another world")],
      ["/ustalik", "nav_mastery", l("Altı ders, on sekiz içki, Usta kartı", "Six lessons, eighteen drinks, the Master's card")],
      ["/collection", "nav_collection", l("Kaydettiklerin, basılı menü", "Your saved drinks, a printable menu")],
    ],
  },
];

export const PAGE_ITEMS: Item[] = GROUPS.flatMap((g) => g.items);
