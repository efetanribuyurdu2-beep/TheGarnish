"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CocktailCard } from "@/components/CocktailCard";
import { COCKTAILS } from "@/core/data/cocktails";
import { ingredientById } from "@/core/data/ingredients";
import { WORLDS, worldById } from "@/core/data/worlds";
import { usePrefs } from "@/lib/prefs";
import type { Cocktail, L, Lang, WorldId } from "@/core/types";
import type { UIKey } from "@/lib/ui";
import { nameLang } from "@/lib/ui";
import { GlassArt } from "@/components/GlassArt";
import { bottleUrl, drinkThumb, glassUrl, propUrl, roomThumb } from "@/lib/stage/assets";
import { daysLeft, weekId } from "@/lib/secret";
import { useToday } from "@/lib/useToday";
import { GREETING, HOUR_LINE } from "@/lib/daytime";
import { usePhase } from "@/lib/useDaytime";
import { NewYearHome } from "@/components/NewYear";
import { SeasonTeaser } from "@/components/Season";
import { findCocktail, isClassic } from "@/lib/catalog";
import { homeScene, TRIO } from "@/lib/stage/scenes";
import { useScene } from "@/lib/stage/useScene";
import { useSeason } from "@/lib/useSeason";
import { FlashlightButton } from "@/components/atmos/Flashlight";

const FEATURES: [string, UIKey, UIKey, string | ((lang: Lang) => string)][] = [
  ["/cellar", "nav_cellar", "cellarSub", (l) => bottleUrl("campari", l)],
  ["/atelier", "nav_atelier", "atelierSub", drinkThumb("nebula")],
  ["/lineage", "nav_lineage", "lineageSub", drinkThumb("negroni")],
  ["/concierge", "nav_concierge", "conciergeSub", roomThumb("riviera")],
  ["/bar", "nav_bar", "barSub", (l) => bottleUrl("bourbon", l)],
  ["/glass-ice", "nav_glass", "glassSub", glassUrl("i-cube")],
  ["/fal", "nav_fal", "falSub", glassUrl("g-star-anise")],
  ["/shot", "nav_shot", "shotSub", drinkThumb("b-52")],
  ["/rehber", "nav_guide", "guideSub", drinkThumb("pour-full-red")],
  ["/ustalik", "nav_mastery", "masterySub", drinkThumb("old-fashioned")],
];

/** The first thing a visitor hears on arriving: the host inviting them to open the menu. */
const INVITE: Record<WorldId, L> = {
  maison: { tr: "Masanız hazır. Le Grand Bar'ın menüsünü getirmemi ister misiniz?", en: "Your table is ready. Shall I bring you Le Grand Bar's menu?" },
  anatolia: { tr: "Hoş geldiniz, buyurun oturun. Meyhanenin listesi masanızda; bir göz atmaz mısınız?", en: "Welcome, please sit. The meyhane's list is on your table; won't you take a look?" },
  cosmos: { tr: "Kalkışa hazırız. Uçuş manifestosu açılmayı bekliyor, kaptan.", en: "Ready for launch. The flight manifest is waiting to be opened, captain." },
  jazz: { tr: "Parola doğru. Kapı arkanızda kapandı; menü yalnızca üyeler için. Bir bakın.", en: "The password is right. The door has closed behind you; the menu is for members only. Take a look." },
  sakura: { tr: "İrasshaimase. Oshinagaki'miz sizi bekliyor; bu akşamın mevsimini seçin.", en: "Irasshaimase. Our oshinagaki awaits; choose tonight's season." },
  alchemist: { tr: "Formül kitabı açık, kazan ısınıyor. Hangi iksirin tarifini istersiniz?", en: "The formulary is open and the cauldron warming. Which elixir shall it be?" },
  tiki: { tr: "Aloha! Grog defterimiz bambu tezgâhta; bir sayfa çevirin.", en: "Aloha! Our grog log is on the bamboo bar; turn a page." },
  boreal: { tr: "Ateş yanıyor, kar dışarıda kaldı. Huş kabuğu menümüzü açın.", en: "The fire is lit and the snow left outside. Open our birch-bark menu." },
  riviera: { tr: "Benvenuti. Kara tahtada bu akşamın spritzleri ve şarapları yazılı.", en: "Benvenuti. Tonight's spritzes and wines are on the chalkboard." },
};

export default function Home() {
  const { world, pick, t, lang, secrets, travel } = usePrefs();
  const router = useRouter();
  const today = useToday();
  const week = weekId(today);
  const phase = usePhase();
  const w = worldById(world ?? "maison");
  const signatures = COCKTAILS.filter((c) => c.world === w.id);
  const pool = [...signatures, ...COCKTAILS.filter(isClassic)];
  // by the calendar day, not the moment: the same moment is another day on the server (UTC) and in Istanbul
  const day = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86_400_000);
  const featured = pool[day % pool.length];

  const trio = TRIO[w.id].map((id) => findCocktail(id, [])!);
  const season = useSeason();
  useScene(() => homeScene(w.id, trio, (id) => router.push(`/cocktails/${id}`), season?.id, () => router.push("/season")), `home-${w.id}-${season?.id}`);
  const step = (n: number) => {
    const ids = WORLDS.map((x) => x.id);
    travel(ids.at((ids.indexOf(w.id) + n) % ids.length)!);
  };

  return (
    <>
      {/* the first screen is the bar: its picture and the three drinks stand behind this (Room, homeScene) */}
      <section className="bar-hero">
        <div className="bar-sign">
          <h1 lang={nameLang(w.bar)}>{pick(w.bar)}</h1>
          <p>{pick(INVITE[w.id])}</p>
        </div>
        <div className="bar-now">
          <h2 lang={nameLang(trio[0].name)}>{pick(trio[0].name)}</h2>
          <p>{shortList(trio[0], pick)}</p>
          <div className="bar-acts">
            <Link href={`/cocktails/${trio[0].id}`} className="btn">{lang === "tr" ? "İçkiye yaklaş" : "Step closer"}</Link>
            <Link href="/cocktails" className="btn ghost">{t("openMenu")}</Link>
            {w.id === "cosmos" && <FlashlightButton />}
          </div>
        </div>
        <div className="bar-turn">
          <button onClick={() => step(-1)} aria-label={lang === "tr" ? "Önceki dünya" : "Previous world"}>‹</button>
          <button onClick={() => step(1)} aria-label={lang === "tr" ? "Sonraki dünya" : "Next world"}>›</button>
        </div>
      </section>
      <div className="below">
        <p className="hero-hour"><b>{pick(GREETING[phase])}.</b> {pick(HOUR_LINE[w.id][phase])}</p>

      <section className="section">
        <h2>{pick(w.collection)}</h2>
        <div className="grid">
          {signatures.map((c) => (
            <CocktailCard key={c.id} c={c} />
          ))}
        </div>
      </section>

      <section className="section today">
        <Link href={`/cocktails/${featured.id}`} className="today-glass" aria-hidden tabIndex={-1}>
          <GlassArt id={featured.id} glass={featured.glass} color="#d9b25f" size={250} />
        </Link>
        <div>
          <span className="eyebrow">{t("featured")}</span>
          <h2 lang={nameLang(featured.name)}>{pick(featured.name)}</h2>
          <p>{pick(featured.story)}</p>
          <Link href={`/cocktails/${featured.id}`} className="btn ghost">{t("falRecipe")}</Link>
        </div>
      </section>

      <nav className="ways" aria-label={t("menu")}>
        {FEATURES.map(([href, title, sub, pic]) => (
          <Link key={href} href={href}>
            <span className="ways-pic" aria-hidden><img src={typeof pic === "string" ? pic : pic(lang)} alt="" loading="lazy" /></span>
            <span>
              <b lang={href === "/concierge" ? "en" : undefined}>{t(title)}</b>
              <small>{t(sub)}</small>
            </span>
          </Link>
        ))}
      </nav>
      <NewYearHome />
      <SeasonTeaser />

      <Link href="/secret" className={`secret-teaser ${secrets?.[week] ? "done" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="secret-wrap" src={secrets?.[week] ? bottleUrl(secrets[week].ing, lang) : propUrl(`secret-${w.id}`)} alt="" loading="lazy" height={120} />
        <span>
          <span className="eyebrow">{t("nav_secret")}</span>
          <b>{secrets?.[week] ? t("secretDone") : t("secretTeaser")}</b>
          <small className="muted">{t(daysLeft(today) === 1 ? "secretLastDay" : "secretDays", { n: daysLeft(today) })}</small>
        </span>
        <span className="secret-teaser-go">{t("secretOpen")} →</span>
      </Link>

      <Link href="/fal" className="secret-teaser fal-teaser">
        <FalCards />
        <span>
          <span className="eyebrow">{t("nav_fal")}</span>
          <b>{t("falTeaser")}</b>
        </span>
        <span className="secret-teaser-go">{t("falOpen")} →</span>
      </Link>

      </div>
    </>
  );
}

/** what is in it, in a few words */
function shortList(c: Cocktail, pick: (l: L) => string) {
  return c.parts.filter((p) => p.ml >= 5).slice(0, 4).map((p) => pick(ingredientById(p.id)!.name).replace(/ \(.*\)/, "")).join(", ");
}

/** Three cards fanned out, the middle one turning: the way into the drink fortune. */
function FalCards() {
  const card = (r: number, x: number) => (
    <g transform={`rotate(${r} 37 62)`}>
      <rect x={x} y="12" width="30" height="46" rx="3" fill="var(--surface)" stroke="currentColor" strokeWidth="1.2" />
      <rect x={x + 4} y="16" width="22" height="38" rx="1.5" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.6" />
    </g>
  );
  return (
    <svg className="fal-cards" viewBox="0 0 74 74" width="74" height="74" aria-hidden>
      {card(-18, 8)}
      {card(18, 36)}
      <g className="fal-cards-mid">
        {card(0, 22)}
        <path d="M37 27l2.2 6.3L45.5 35l-6.3 2.2L37 43.5l-2.2-6.3L28.5 35l6.3-1.7Z" fill="currentColor" />
      </g>
    </svg>
  );
}
