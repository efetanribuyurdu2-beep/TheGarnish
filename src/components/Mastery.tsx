"use client";

/**
 * Ustalık Yolu (the Mastery Path, roadmap 1.5): the path across the six lessons, a lesson with
 * its three drinks, the Usta card, and the line on a lesson drink's page. The model is
 * src/lib/mastery.ts; a drink is stamped when it is written in the Palate Journal as made.
 */
import Link from "next/link";
import { GlassArt } from "@/components/GlassArt";
import { INK } from "@/components/inkStamp";
import { MasteryStamp, dotted } from "@/components/MasteryStamp";
import { LogoMark } from "@/core/components/Logo";
import { analyse } from "@/core/balance";
import { cocktailById } from "@/core/data/cocktails";
import type { L, WorldId } from "@/core/types";
import { LESSONS, ROMAN, TOTAL, familyOf, lessonOf, masterDay, pathOf, type LessonState, type Mastery } from "@/lib/mastery";
import { usePrefs } from "@/lib/prefs";
import { cos, sin } from "@/lib/trig";
import { nameLang } from "@/lib/ui";

const l = (tr: string, en: string): L => ({ tr, en });

export const MW = {
  title: l("Ustalık Yolu", "Mastery Path"),
  lesson: l("Ders", "Lesson"),
  stamps: l("damga", "stamps"),
  lessons: l("ders", "lessons"),
  next: l("Sıradaki", "Next"),
  make: l("Yap", "Make it"),
  recipe: l("Tarif", "Recipe"),
  again: l("Yeniden yap", "Make it again"),
  rule: l("Ezberle", "Remember"),
  how: l(
    "Bir içkiyi Yap ile adım adım hazırla, sonunda Deftere yaz'a dokunup “Yaptım” diye kaydet: damga basılır. Alkolsüz sürümü de sayılır.",
    "Make a drink step by step with Make it, then tap Write it down and save it as “I made it”: the stamp is pressed. The alcohol-free version counts too.",
  ),
  done: l("Ders tamam", "Lesson complete"),
  master: l("Usta", "Master"),
  masterKicker: l("Garnish · Ustalık Yolu", "Garnish · Mastery Path"),
  masterLine: l("Altı aile, on sekiz içki; hepsi kendi elinle.", "Six families, eighteen drinks, every one by your own hand."),
  masterLocked: l("On sekiz damganın hepsini topla; bu kart senin adınla basılsın.", "Collect all eighteen stamps and this card is printed in your name."),
  masterDone: l("Artık bir ustasın. Kartın hazır: indir, paylaş, barın duvarına as.", "You are a master now. Your card is ready: download it, share it, hang it behind your bar."),
  name: l("Kartta yazacak ad", "The name on the card"),
  namePh: l("Adını yaz", "Write your name"),
  download: l("Kartı indir", "Download the card"),
  share: l("Paylaş", "Share"),
  shareText: l("Garnish Ustalık Yolu'nu bitirdim: altı aile, on sekiz içki.", "I finished Garnish's Mastery Path: six families, eighteen drinks."),
  line: l("Ustalık Yolu · Ders {n}", "Mastery Path · Lesson {n}"),
  lineTodo: l("Yapıp deftere “Yaptım” diye yazınca damgası basılır.", "Make it and write it in your journal as made to earn its stamp."),
  lineDone: l("Damgalandı · {day}", "Stamped · {day}"),
  guideHint: l("Deftere yazınca Ustalık Yolu'na damgası basılır.", "Write it down and the Mastery Path stamps it."),
  toastStamp: l("Ustalık damgası", "Mastery stamp"),
  toastLesson: l("Ders tamam: {title}", "Lesson complete: {title}"),
  toastMaster: l("Usta oldun! Kartın hazır", "You are a master! Your card is ready"),
};

export function useSay() {
  const { pick } = usePrefs();
  return (x: L, vars?: Record<string, string | number>) => {
    let s = pick(x);
    for (const [k, v] of Object.entries(vars ?? {})) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  };
}

/** The day a lesson was finished: the last of its three stamps. */
export const lessonDay = (m: Mastery, n: number) => {
  const days = LESSONS[n].drinks.map((d) => m[d.id]);
  return days.every(Boolean) ? days.sort().at(-1)! : undefined;
};

// ───────────────────────────────────────────── the path

/** Seven stations: the six lessons, each with three marks for its drinks, then the card. */
export function PathMap({ lessons, master }: { lessons: LessonState[]; master: boolean }) {
  const say = useSay();
  return (
    <ol className="mp-path" aria-label={say(MW.title)}>
      {lessons.map((x) => (
        <li key={x.lesson.root} className={`mp-station ${x.done ? "done" : ""} ${x.open ? "open" : ""}`}>
          <a href={`#ders-${x.n + 1}`} aria-label={`${say(MW.lesson)} ${ROMAN[x.n]} · ${x.got}/3`}>
            <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden>
              {[0, 1, 2].map((k) => (
                <path key={k} className={k < x.got ? "on" : ""} d={arc(k)} fill="none" strokeWidth="3" strokeLinecap="round" />
              ))}
              <circle className="mp-core" cx="24" cy="24" r="16" />
              <text x="24" y="28.5" textAnchor="middle">{ROMAN[x.n]}</text>
            </svg>
          </a>
          <small lang="en">{FAMILY_WORD[x.lesson.root]}</small>
        </li>
      ))}
      <li className={`mp-station mp-crown ${master ? "done" : ""}`}>
        <a href="#usta" aria-label={say(MW.master)}>
          <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden>
            <circle className="mp-core" cx="24" cy="24" r="19" />
            <path d="M13 30 L15 18 L20 24 L24 15 L28 24 L33 18 L35 30Z" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M14 33 H34" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </a>
        <small>{say(MW.master)}</small>
      </li>
    </ol>
  );
}

const FAMILY_WORD: Record<string, string> = { oldfashioned: "Old Fashioned", martini: "Martini", daiquiri: "Daiquiri", sidecar: "Sidecar", highball: "Highball", flip: "Flip" };

/** A third of a ring around a station, with a small gap between the three. */
function arc(k: number) {
  const r = 21;
  const a0 = ((k * 120 - 90 + 8) * Math.PI) / 180;
  const a1 = (((k + 1) * 120 - 90 - 8) * Math.PI) / 180;
  const p = (a: number) => `${(24 + r * cos(a)).toFixed(2)} ${(24 + r * sin(a)).toFixed(2)}`;
  return `M${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}`;
}

// ───────────────────────────────────────────── a lesson

export function LessonView({ x, mastery, world }: { x: LessonState; mastery: Mastery; world: WorldId }) {
  const { pick, lang } = usePrefs();
  const say = useSay();
  const fam = familyOf(x.lesson);
  return (
    <section className={`section mp-lesson ${x.done ? "done" : ""}`} id={`ders-${x.n + 1}`}>
      <header className="mp-lesson-head">
        <span className="eyebrow">
          {say(MW.lesson)} {ROMAN[x.n]} · {x.got}/3
        </span>
        <h2>{pick(x.lesson.title)}</h2>
        <p className="mp-family">
          <b>{pick(fam.name)}</b> · {pick(fam.formula)}
        </p>
        <p className="mp-skill">{pick(x.lesson.skill)}</p>
      </header>
      <p className="mp-text">{pick(x.lesson.text)}</p>
      <p className="mp-rule">
        <small>{say(MW.rule)}</small>
        <b>{pick(x.lesson.rule)}</b>
      </p>
      <ol className="mp-drinks">
        {x.lesson.drinks.map((d, k) => {
          const c = cocktailById(d.id)!;
          const a = analyse(c.parts, c.method);
          const day = mastery[d.id];
          return (
            <li key={d.id} className={`mp-drink ${day ? "got" : ""}`}>
              <span className="mp-num">{k + 1}</span>
              <div className="mp-glass">
                {day ? (
                  <MasteryStamp world={world} root={x.lesson.root} lesson={x.n} day={day} lang={lang} size={96} uid={`m${d.id}`} />
                ) : (
                  <GlassArt id={c.id} glass={c.glass} color={a.color} opaque={a.opaque} ice={c.ice} method={c.method} garnish={c.garnish} size={72} animate={false} />
                )}
              </div>
              <div className="mp-drink-text">
                <Link href={`/cocktails/${c.id}`} className="mp-name" lang={nameLang(c.name)}>
                  {pick(c.name)}
                </Link>
                <p>{pick(d.learn)}</p>
                <div className="mp-acts">
                  {day ? (
                    <>
                      <span className="mp-day">{say(MW.lineDone, { day: dotted(day) })}</span>
                      <Link className="link" href={`/cocktails/${c.id}?yap=1`}>{say(MW.again)}</Link>
                    </>
                  ) : (
                    <>
                      <Link className="btn small" href={`/cocktails/${c.id}?yap=1`}>
                        {say(MW.make)} <span aria-hidden>→</span>
                      </Link>
                      <Link className="link" href={`/cocktails/${c.id}`}>{say(MW.recipe)}</Link>
                    </>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// ───────────────────────────────────────────── the card

export function UstaCard({ mastery }: { mastery: Mastery }) {
  const { pick, lang, world, palette, traveller, set } = usePrefs();
  const say = useSay();
  const w = world ?? "maison";
  const { got, master } = pathOf(mastery);
  const day = masterDay(mastery);
  const name = traveller.trim();
  const src = `/api/usta?w=${w}${w === "maison" ? `.${palette}` : ""}&l=${lang}&d=${day ?? ""}${name ? `&ad=${encodeURIComponent(name)}` : ""}`;

  const shareCard = async () => {
    try {
      const blob = await (await fetch(src)).blob();
      const file = new File([blob], "garnish-usta.jpg", { type: "image/jpeg" });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: say(MW.shareText) });
      else window.open(src, "_blank");
    } catch {
      /* the visitor closed the share sheet */
    }
  };

  return (
    <section className="section mp-usta" id="usta">
      <div className={`usta-card ${master ? "done" : ""}`} style={{ "--stamp-ink": INK[w] } as React.CSSProperties}>
        <span className="usta-kicker" lang="en">{pick(MW.masterKicker)}</span>
        <span className="usta-crest" aria-hidden>
          <LogoMark size={64} />
        </span>
        <h2 className="usta-title">{say(MW.master)}</h2>
        <p className="usta-name">{name || " "}</p>
        <p className="usta-line">{pick(MW.masterLine)}</p>
        <div className="usta-seals">
          {LESSONS.map((x, n) => {
            const d = lessonDay(mastery, n);
            return (
              <span key={x.root} className={d ? "on" : ""}>
                <MasteryStamp world={w} root={x.root} lesson={n} day={d} lang={lang} size={74} uid={`u${x.root}`} />
              </span>
            );
          })}
        </div>
        {master ? <span className="usta-date">{dotted(day!)}</span> : <span className="usta-date">{got}/{TOTAL}</span>}
      </div>
      <div className="usta-side">
        <p className="usta-say">{pick(master ? MW.masterDone : MW.masterLocked)}</p>
        {!master && (
          <div className="pp-progress mp-progress" aria-hidden>
            <i style={{ width: `${(got / TOTAL) * 100}%` }} />
          </div>
        )}
        <label className="usta-field">
          <span className="j-label">{say(MW.name)}</span>
          <input className="input" value={traveller ?? ""} maxLength={28} placeholder={say(MW.namePh)} onChange={(e) => set({ traveller: e.target.value })} />
        </label>
        {master && (
          <div className="usta-acts">
            <a className="btn" href={src} download="garnish-usta.jpg">{say(MW.download)}</a>
            <button className="btn ghost" onClick={shareCard}>{say(MW.share)}</button>
          </div>
        )}
      </div>
    </section>
  );
}

// ───────────────────────────────────────────── on a drink page

/** "Mastery Path · Lesson II": shown on the eighteen drinks' pages, stamped or not. */
export function MasteryLine({ id }: { id: string }) {
  const { mastery, ready, pick } = usePrefs();
  const say = useSay();
  const at = lessonOf(id);
  if (!at || !ready) return null;
  const lesson = LESSONS[at.lesson];
  const day = mastery[id];
  return (
    <Link href={`/ustalik#ders-${at.lesson + 1}`} className={`j-line mp-line ${day ? "got" : ""}`}>
      <span className="eyebrow">{say(MW.line, { n: ROMAN[at.lesson] })}</span>
      <span>{pick(lesson.title)}</span>
      <small>{day ? say(MW.lineDone, { day: dotted(day) }) : say(MW.lineTodo)}</small>
    </Link>
  );
}
