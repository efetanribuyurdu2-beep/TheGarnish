"use client";

import { GlassArt } from "@/components/GlassArt";
import { usePrefs } from "@/lib/prefs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { COCKTAILS } from "@/core/data/cocktails";
import { worldById } from "@/core/data/worlds";
import type { Glass, L, WorldId } from "@/core/types";
import { GLASS_WHY } from "@/lib/glassWhy";
import { GLASS_LABEL, nameLang, fitWord } from "@/lib/ui";
import { glassUrl } from "@/lib/stage/assets";
import { Echo } from "@/components/Echo";
import { vesselScene } from "@/lib/stage/scenes";
import { useScene } from "@/lib/stage/useScene";

/** The glasses every bar has, each shown with a drink of ours in it. */
const GLASSES: [Glass, string][] = [
  ["coupe", "daiquiri"], ["martini", "martini"], ["nicknora", "chrysanthemum"], ["rocks", "old-fashioned"], ["highball", "tom-collins"], ["flute", "french-75"],
  ["wine", "aperol-spritz"], ["snifter", "geri-sayim"], ["glencairn", "bobby-burns"], ["julep", "mint-julep"], ["mug", "moscow-mule"], ["hurricane", "hurricane"], ["tiki", "zombie"],
  ["beer", "michelada"], ["toddy", "sicak-sarap"], ["shot", "b-52"],
];
/** The vessels only one world pours in, with one of its own drinks. */
const VESSELS: [WorldId, [Glass, string][]][] = [
  ["anatolia", [["fincan", "kahve-fali"], ["istikan", "nar-sumak-sour"], ["raki", "bozcaada"]]],
  ["cosmos", [["orb", "nebula"]]],
  ["jazz", [["teacup", "bees-knees"]]],
  ["sakura", [["ochoko", "tsuki"], ["masu", "hanami-sour"]]],
  ["alchemist", [["beaker", "philosophers-stone"], ["flask", "night-tincture"]]],
  ["tiki", [["coconut", "pina-colada"], ["pineapple", "painkiller"]]],
  ["boreal", [["ryumka", "taiga"], ["kuksa", "lingon-sour"], ["iceglass", "gzhel"]]],
  ["riviera", [["kylix", "aegean-garden"], ["terracotta", "chinotto-rosmarino"]]],
];

const ICE: { name: L; pic: string; text: L }[] = [
  { name: { tr: "Kristal berrak buz", en: "Crystal-clear ice" }, pic: "i-cube", text: { tr: "Yönlü dondurma: suyu yalıtılmış bir kapta dondurun, böylece hava kabarcıkları alta itilir. Berrak üst kısmı kesip kullanın.", en: "Directional freezing: freeze water in an insulated cooler so air is pushed down. Cut and use the clear top." } },
  { name: { tr: "Buz küresi", en: "Ice sphere" }, pic: "i-sphere", text: { tr: "Az yüzey alanı, yavaş erime. Sert içkiler için idealdir.", en: "Low surface area, slow melt. Ideal for spirit-forward drinks." } },
  { name: { tr: "Kırık buz", en: "Crushed ice" }, pic: "i-crushed", text: { tr: "Hızlı soğutur ve sulandırır. Tiki, julep ve swizzle'lar için.", en: "Chills and dilutes fast. For tiki, juleps and swizzles." } },
  { name: { tr: "Collins sütunu", en: "Collins spear" }, pic: "i-collins", text: { tr: "Highball bardağının boyunda tek parça buz: Japon highball'larının sırrı.", en: "A single glass-length spear: the secret of the Japanese highball." } },
];

const GARNISH: { name: L; pic: string; text: L }[] = [
  { name: { tr: "Kabuk bükme (twist)", en: "The twist" }, pic: "g-lemon-twist", text: { tr: "Kabuğu bardağın üzerinde sıkın; yağları içkinin yüzeyine püskürür. Sonra kenara sürtün.", en: "Express the peel over the glass so its oils mist the surface, then rub the rim." } },
  { name: { tr: "Tuz ve şeker kenar", en: "Salt & sugar rim" }, pic: "g-salt-rim", text: { tr: "Kenarın sadece yarısını kaplayın, misafir tercih etsin.", en: "Rim only half the glass so the guest can choose." } },
  { name: { tr: "Alevli portakal", en: "Flamed orange" }, pic: "g-orange-twist", text: { tr: "Kabuğu bir kibrit alevinin üzerinden sıkın: yağlar karamelize olur, küçük bir gösteri doğar.", en: "Squeeze the peel through a match flame: the oils caramelise in a small spectacle." } },
  { name: { tr: "Nane şaplatma", en: "Spanking mint" }, pic: "g-mint", text: { tr: "Nane dalını avucunuzda bir kez şaplatın: aroması uyanır, yaprak ezilmez.", en: "Clap the mint between your palms once: it wakes the aroma without bruising." } },
];

const VESSEL_TITLE: L = { tr: "Dünyaların kendi kadehleri", en: "The worlds' own vessels" };

/** A glass: one of our drinks in it, what it is for, and that drink's recipe. */
function GlassCard({ g, id, world }: { g: Glass; id: string; world?: WorldId }) {
  const { pick } = usePrefs();
  const c = COCKTAILS.find((x) => x.id === id)!;
  return (
    <div className="card">
      <GlassArt id={id} glass={g} color="transparent" size={150} animate={false} />
      <h3>{pick(GLASS_LABEL[g])}</h3>
      {world && <small className="muted" lang="en">{pick(worldById(world).name)}</small>}
      <p>{pick(GLASS_WHY[g])}</p>
      <Link className="link" href={`/cocktails/${id}`} lang={nameLang(c.name)}>{pick(c.name)} →</Link>
    </div>
  );
}

export default function GlassIcePage() {
  const { pick, t, world } = usePrefs();
  // this world's own come first
  const vessels = [...VESSELS].sort((a, b) => Number(b[0] === world) - Number(a[0] === world));
  // this world's own vessels stand on the bar, the bar's everyday ones beside them
  const router = useRouter();
  const three = [...(VESSELS.find(([w]) => w === world)?.[1] ?? []).map(([, id]) => id), "martini", "old-fashioned", "french-75"].slice(0, 3);
  useScene(() => vesselScene(three, (id) => router.push(`/cocktails/${id}`)), three.join());
  return (
    <>
      <article className="drinkpage glasses-page">
      <header className="detail-head">
        <h1 style={fitWord(t("nav_glass"))}>{t("nav_glass")}</h1>
        <Echo text={t("nav_glass")} />
        <p>{t("glassSub")}</p>
      </header>
      <p className="row-gap">
        <a className="btn" href="#kadeh">{t("glass")} ↓</a>
        <a className="btn ghost" href="#buz">{t("ice")}</a>
      </p>
      </article>
      <section className="section" id="kadeh">
        <h2>{t("glass")}</h2>
        <div className="guide-grid">
          {GLASSES.map(([g, id]) => <GlassCard key={g} g={g} id={id} />)}
        </div>
      </section>
      <section className="section">
        <h2>{pick(VESSEL_TITLE)}</h2>
        <div className="guide-grid">
          {vessels.flatMap(([w, list]) => list.map(([g, id]) => <GlassCard key={g} g={g} id={id} world={w} />))}
        </div>
      </section>
      <section className="section" id="buz">
        <h2>{t("ice")}</h2>
        <div className="grid wide">
          {ICE.map((i) => (
            <div key={i.name.en} className="card craft">
              <img src={glassUrl(i.pic)} alt="" loading="lazy" />
              <h3 lang={nameLang(i.name)}>{pick(i.name)}</h3>
              <p className="muted">{pick(i.text)}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="section">
        <h2>{t("garnish")}</h2>
        <div className="grid wide">
          {GARNISH.map((i) => (
            <div key={i.name.en} className="card craft">
              <img src={glassUrl(i.pic)} alt="" loading="lazy" />
              <h3 lang={nameLang(i.name)}>{pick(i.name)}</h3>
              <p className="muted">{pick(i.text)}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
