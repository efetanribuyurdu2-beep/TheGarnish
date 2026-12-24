"use client";

/**
 * Damak Defteri (the Palate Journal, roadmap 1.4): the sheet that writes an entry (made or had,
 * stars, a note, the place, the day, a photo of one's own), the entry as it shows in the Journal,
 * the line on a drink page, and the palate map. The model is src/lib/palate.ts; the photos live
 * in IndexedDB (src/lib/photoStore.ts). Everything here is the visitor's own, read after
 * localStorage, so none of it is drawn on the server.
 */
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CocktailCard } from "@/components/CocktailCard";
import { FlavorRadar } from "@/components/FlavorRadar";
import { GarnishDna } from "@/components/GarnishDna";
import { garnishDna } from "@/lib/garnishDna";
import { GlassArt } from "@/components/GlassArt";
import { layersOf } from "@/core/layers";
import { analyse } from "@/core/balance";
import { COCKTAILS } from "@/core/data/cocktails";
import { pour } from "@/core/zero";
import type { Cocktail, L, Profile } from "@/core/types";
import { allCocktails, findCocktail } from "@/lib/catalog";
import { NOTE_MAX, PALATE_MIN, PLACE_MAX, baseOf, dayOf, entryId, leaningOf, leaningWords, nextDrinks, palateOf, statsOf, type JournalEntry } from "@/lib/palate";
import { dropPhoto, getPhoto, putPhoto, shrinkPhoto } from "@/lib/photoStore";
import { usePrefs } from "@/lib/prefs";
import { searchCocktails } from "@/lib/search";
import { nameLang } from "@/lib/ui";

const l = (tr: string, en: string): L => ({ tr, en });

export const JW = {
  write: l("Deftere yaz", "Write it down"),
  title: l("Damak Defteri", "Palate Journal"),
  sub: l("Yaptığın ya da bir yerde içtiğin içkiler: puanın, notun, fotoğrafın. Yazdıkça damak haritan çıkar.", "The drinks you made or had somewhere: your stars, your note, your photo. The more you write, the clearer your palate map."),
  newEntry: l("Yeni kayıt", "New entry"),
  edit: l("Kaydı düzenle", "Edit the entry"),
  which: l("Hangi içki?", "Which drink?"),
  search: l("İçki ara", "Search drinks"),
  made: l("Yaptım", "I made it"),
  had: l("Bir yerde içtim", "I had it"),
  madeShort: l("Yaptım", "Made"),
  hadShort: l("İçtim", "Had"),
  stars: l("Puanın", "Your stars"),
  star: l("{n} yıldız", "{n} stars"),
  clear: l("Puanı kaldır", "Clear the stars"),
  note: l("Notun", "Your note"),
  notePh: l("Nasıldı? Bir dahakine neyi değiştirirdin?", "How was it? What would you change next time?"),
  place: l("Nerede?", "Where?"),
  placePh: l("Bar, şehir, bir akşam…", "A bar, a city, an evening…"),
  day: l("Gün", "Day"),
  photo: l("Fotoğrafın", "Your photo"),
  addPhoto: l("Fotoğraf ekle", "Add a photo"),
  changePhoto: l("Değiştir", "Change"),
  dropPhoto: l("Kaldır", "Remove"),
  photoNote: l("Fotoğraf yalnız bu cihazda saklanır; hesaplar gelene kadar yedeği yok.", "The photo stays on this device only; until accounts arrive it has no backup."),
  photoBad: l("Bu fotoğraf okunamadı.", "This photo could not be read."),
  save: l("Kaydet", "Save"),
  cancel: l("Vazgeç", "Cancel"),
  remove: l("Kaydı sil", "Delete the entry"),
  sure: l("Silinsin mi? Geri alınamaz.", "Delete it? This cannot be undone."),
  yes: l("Evet, sil", "Yes, delete"),
  close: l("Kapat", "Close"),
  saved: l("Deftere yazıldı.", "Written in your journal."),
  servings: l("{n} kadeh", "{n} glasses"),
  zero: l("0%", "0%"),
  inJournal: l("Defterinde", "In your journal"),
  times: l("{n} kayıt", "{n} entries"),
  once: l("1 kayıt", "1 entry"),
  lastNote: l("Son notun", "Your last note"),
  map: l("Damak haritan", "Your palate map"),
  dnaWait: l("Garnish DNA için üç farklı içkiyi puanla. En az birine dört ya da beş yıldız verdiğinde kartın hazır.", "Rate three different drinks, giving at least one four or five stars, to reveal your Garnish DNA card."),
  mapWait: l("Haritan {n} kayıttan sonra çizilir: şimdilik {k}.", "Your map is drawn after {n} entries: {k} so far."),
  mapFrom: l("{n} kayıttan, {d} içkiden.", "From {n} entries, {d} drinks."),
  next: l("Damağına göre sıradakiler", "Next, for your palate"),
  empty: l("Bir içkiyi yaptığında ya da bir barda içtiğinde, içki sayfasındaki “Deftere yaz”a dokun; ya da buradan yaz.", "When you make a drink or have one at a bar, tap “Write it down” on its page, or write it here."),
  ledgerMade: l("Yapılan", "Made"),
  ledgerHad: l("İçilen", "Had"),
  ledgerAvg: l("Ortalama", "Average"),
  ledgerFav: l("En sevdiğin", "Your favourite"),
  gone: l("Bu içki artık yok", "This drink is gone"),
};

type Say = (x: L, vars?: Record<string, string | number>) => string;
function useSay(): Say {
  const { pick } = usePrefs();
  return (x, vars) => {
    let s = pick(x);
    for (const [k, v] of Object.entries(vars ?? {})) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  };
}

/** A day as "15 Ara 2026" in the visitor's language. */
function dayWords(date: string, lang: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(lang === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// ───────────────────────────────────────────── stars

export function Stars({ value, size = 18 }: { value: number; size?: number }) {
  return (
    <span className="j-stars" aria-label={`${value}/5`} role="img">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} on={n <= value} size={size} />
      ))}
    </span>
  );
}
function Star({ on, size }: { on: boolean; size: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden className={on ? "on" : ""}>
      <path d="M12 2.8l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.7l-5.6 3.1 1.3-6.2L3 9.3l6.3-.7z" strokeLinejoin="round" />
    </svg>
  );
}

// ───────────────────────────────────────────── the photo

/** An entry's photo from IndexedDB, or nothing while it loads (or if this device has none). */
export function JournalPhoto({ id, alt, className }: { id: string; alt: string; className?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let u: string | null = null;
    let gone = false;
    void getPhoto(id).then((b) => {
      if (!b || gone) return;
      u = URL.createObjectURL(b);
      setUrl(u);
    });
    return () => {
      gone = true;
      if (u) URL.revokeObjectURL(u);
    };
  }, [id]);
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt={alt} className={className} /> : null;
}

// ───────────────────────────────────────────── the sheet

export interface SheetOpen {
  drink?: Cocktail; // none: the sheet asks which
  zero?: boolean;
  entry?: JournalEntry; // editing this one
  kind?: "made" | "had";
  servings?: number;
}

export function JournalSheet({ open, onClose }: { open: SheetOpen; onClose: (saved?: JournalEntry) => void }) {
  const { pick, lang, world, creations, saveEntry, removeEntry } = usePrefs();
  const say = useSay();
  const e0 = open.entry;
  const [drink, setDrink] = useState<Cocktail | undefined>(() => open.drink ?? (e0 ? findCocktail(e0.drink, creations) : undefined));
  const [kind, setKind] = useState<"made" | "had">(e0?.kind ?? open.kind ?? "made");
  const [rating, setRating] = useState(e0?.rating ?? 0);
  const [note, setNote] = useState(e0?.note ?? "");
  const [place, setPlace] = useState(e0?.place ?? "");
  const [day, setDay] = useState(() => e0?.date ?? dayOf(new Date()));
  const [today] = useState(() => dayOf(new Date()));
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [hadPhoto, setHadPhoto] = useState(!!e0?.photo);
  const [photoErr, setPhotoErr] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);
  const [q, setQ] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");
  const zero = e0?.zero ?? open.zero ?? false;

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    panel.current?.querySelector<HTMLElement>("input, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    document.body.classList.add("sheet-open");
    return () => {
      window.removeEventListener("keydown", onKey, true);
      if (!document.querySelector(".guide")) document.body.classList.remove("sheet-open");
      prev?.focus();
    };
  }, [onClose]);
  useEffect(() => () => void (photo && URL.revokeObjectURL(photo.url)), [photo]);

  const found = useMemo(() => (drink ? [] : searchCocktails(allCocktails(world, creations), q).slice(0, 6)), [drink, q, world, creations]);

  const choose = async (f: File | undefined) => {
    if (!f) return;
    setPhotoErr(false);
    try {
      const blob = await shrinkPhoto(f);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setPhotoErr(true);
    }
  };

  const save = async () => {
    if (!drink || busy) return;
    setBusy(true);
    const id = e0?.id ?? entryId(Date.now(), Math.random());
    let kept = hadPhoto && !photo;
    if (photo) {
      try {
        await putPhoto(id, photo.blob);
        kept = true;
      } catch {
        kept = false;
      }
    } else if (!hadPhoto && e0?.photo) await dropPhoto(id);
    const e: JournalEntry = { id, drink: drink.id, kind, rating, note: note.trim().slice(0, NOTE_MAX), date: day && day <= today ? day : today };
    if (zero) e.zero = true;
    if (kind === "had" && place.trim()) e.place = place.trim().slice(0, PLACE_MAX);
    if (kept) e.photo = true;
    const n = e0?.servings ?? open.servings;
    if (kind === "made" && n && n > 1) e.servings = n;
    saveEntry(e);
    onClose(e);
  };

  const remove = async () => {
    if (!e0) return;
    if (e0.photo) await dropPhoto(e0.id);
    removeEntry(e0.id);
    onClose();
  };

  const shown = drink ? pour(drink, zero).c : undefined;
  const a = shown ? analyse(shown.parts, shown.method) : undefined;
  const photoUrl = photo?.url;

  return createPortal(
    <div className="share-sheet j-sheet" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="share-panel j-panel" role="dialog" aria-modal="true" aria-labelledby={`${uid}-h`} ref={panel}>
        <button className="share-close" onClick={() => onClose()} aria-label={say(JW.close)}>×</button>
        <span className="eyebrow">{say(JW.title)}</span>
        <h2 id={`${uid}-h`}>{say(e0 ? JW.edit : JW.write)}</h2>

        {drink && shown && a ? (
          <div className="j-drink">
            <GlassArt id={shown.id} glass={shown.glass} color={a.color} opaque={a.opaque} ice={shown.ice} method={shown.method} garnish={shown.garnish} layers={layersOf(shown)} size={64} />
            <div>
              <b lang={nameLang(drink.name)}>{pick(drink.name)}</b>
              {zero && <span className="badge zero">{say(JW.zero)}</span>}
            </div>
            {!open.drink && !e0 && (
              <button className="link j-change" onClick={() => setDrink(undefined)}>{say(JW.changePhoto)}</button>
            )}
          </div>
        ) : (
          <div className="j-pick">
            <label className="j-label" htmlFor={`${uid}-q`}>{say(JW.which)}</label>
            <input id={`${uid}-q`} className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={say(JW.search)} autoComplete="off" />
            <ul>
              {found.map((c) => (
                <li key={c.id}>
                  <button onClick={() => setDrink(c)} lang={nameLang(c.name)}>{pick(c.name)}</button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="version-toggle j-kind" role="group" aria-label={say(JW.title)}>
          <button className={kind === "made" ? "on" : ""} aria-pressed={kind === "made"} onClick={() => setKind("made")}>{say(JW.made)}</button>
          <button className={kind === "had" ? "on" : ""} aria-pressed={kind === "had"} onClick={() => setKind("had")}>{say(JW.had)}</button>
        </div>

        <div className="j-field">
          <span className="j-label" id={`${uid}-s`}>{say(JW.stars)}</span>
          <div className="j-rate" role="radiogroup" aria-labelledby={`${uid}-s`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} role="radio" aria-checked={rating === n} aria-label={say(JW.star, { n })} onClick={() => setRating(rating === n ? 0 : n)} className={n <= rating ? "on" : ""}>
                <Star on={n <= rating} size={34} />
              </button>
            ))}
          </div>
        </div>

        <label className="j-field">
          <span className="j-label">{say(JW.note)}</span>
          <textarea className="input" rows={3} maxLength={NOTE_MAX} value={note} onChange={(e) => setNote(e.target.value)} placeholder={say(JW.notePh)} />
          <small className="j-count">{note.length}/{NOTE_MAX}</small>
        </label>

        <div className="j-row">
          {kind === "had" && (
            <label className="j-field">
              <span className="j-label">{say(JW.place)}</span>
              <input className="input" maxLength={PLACE_MAX} value={place} onChange={(e) => setPlace(e.target.value)} placeholder={say(JW.placePh)} />
            </label>
          )}
          <label className="j-field j-day">
            <span className="j-label">{say(JW.day)}</span>
            <input className="input" type="date" max={today} value={day} onChange={(e) => setDay(e.target.value)} lang={lang} />
          </label>
        </div>

        <div className="j-field">
          <span className="j-label">{say(JW.photo)}</span>
          <div className="j-photo">
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt="" />
            ) : hadPhoto && e0 ? (
              <JournalPhoto id={e0.id} alt="" />
            ) : null}
            <label className="btn ghost small j-file">
              {say(photoUrl || hadPhoto ? JW.changePhoto : JW.addPhoto)}
              <input type="file" accept="image/*" onChange={(e) => void choose(e.target.files?.[0])} />
            </label>
            {(photoUrl || hadPhoto) && (
              <button
                className="link"
                onClick={() => {
                  setPhoto(null);
                  setHadPhoto(false);
                }}
              >
                {say(JW.dropPhoto)}
              </button>
            )}
          </div>
          {photoErr && <p className="hint warn">{say(JW.photoBad)}</p>}
          <p className="hint">{say(JW.photoNote)}</p>
        </div>

        <div className="j-actions">
          {e0 &&
            (sure ? (
              <button className="btn ghost j-del" onClick={() => void remove()}>{say(JW.yes)}</button>
            ) : (
              <button className="link j-del" onClick={() => setSure(true)}>{say(JW.remove)}</button>
            ))}
          {sure && <span className="hint">{say(JW.sure)}</span>}
          <span className="j-gap" />
          <button className="btn ghost" onClick={() => onClose()}>{say(JW.cancel)}</button>
          <button className="btn" onClick={() => void save()} disabled={!drink || busy}>{say(JW.save)}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

// ───────────────────────────────────────────── an entry

export function EntryCard({ e, onEdit }: { e: JournalEntry; onEdit: (e: JournalEntry) => void }) {
  const { pick, lang, creations } = usePrefs();
  const say = useSay();
  const c = findCocktail(e.drink, creations);
  const shown = c ? pour(c, !!e.zero).c : undefined;
  const a = shown ? analyse(shown.parts, shown.method) : undefined;
  const name = c ? pick(c.name) : say(JW.gone);
  return (
    <li className="j-entry">
      <div className="j-pic">
        {e.photo && <JournalPhoto id={e.id} alt={name} className="j-img" />}
        {shown && a && <GlassArt id={shown.id} glass={shown.glass} color={a.color} opaque={a.opaque} ice={shown.ice} method={shown.method} garnish={shown.garnish} layers={layersOf(shown)} size={72} />}
      </div>
      <div className="j-body">
        <div className="j-top">
          {c ? (
            <Link href={c.author ? "/defter" : `/cocktails/${c.id}`} className="j-name" lang={nameLang(c.name)}>{name}</Link>
          ) : (
            <span className="j-name muted">{name}</span>
          )}
          {e.zero && <span className="badge zero">0%</span>}
        </div>
        <div className="j-meta">
          <span className="j-tag">{say(e.kind === "made" ? JW.madeShort : JW.hadShort)}</span>
          {e.rating > 0 && <Stars value={e.rating} size={15} />}
          <span>{dayWords(e.date, lang)}</span>
          {e.place && <span>· {e.place}</span>}
          {e.servings && <span>· {say(JW.servings, { n: e.servings })}</span>}
        </div>
        {e.note && <p className="j-note">{e.note}</p>}
      </div>
      <button className="link j-edit" onClick={() => onEdit(e)} aria-label={`${say(JW.edit)}: ${name}`}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
          <path d="M4 20h4L19 9l-4-4L4 16z M14 6l4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </button>
    </li>
  );
}

// ───────────────────────────────────────────── on a drink page

/** "Defterinde: ★★★★ · 2 kayıt · son notun…" under a drink's actions, once it has entries. */
export function DrinkJournalLine({ id }: { id: string }) {
  const { journal, ready, lang } = usePrefs();
  const say = useSay();
  const mine = ready ? journal.filter((e) => e.drink === id) : [];
  if (!mine.length) return null;
  const rated = mine.filter((e) => e.rating);
  const avg = rated.length ? Math.round(rated.reduce((s, e) => s + e.rating, 0) / rated.length) : 0;
  const withNote = mine.find((e) => e.note);
  return (
    <Link href="/defter#damak" className="j-line">
      <span className="eyebrow">{say(JW.inJournal)}</span>
      {avg > 0 && <Stars value={avg} size={14} />}
      <span>{mine.length === 1 ? say(JW.once) : say(JW.times, { n: mine.length })} · {dayWords(mine[0].date, lang)}</span>
      {withNote && <q>{withNote.note.length > 90 ? `${withNote.note.slice(0, 88)}…` : withNote.note}</q>}
    </Link>
  );
}

// ───────────────────────────────────────────── in the Journal

const PEN = (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
    <path d="M4 20h4L19 9l-4-4L4 16z M14 6l4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);
export const PenIcon = () => PEN;

/** A profile scaled so its strongest axis reaches 4.5 of 5: the shape of a palate, not its size. */
function reach(p: Profile): Profile {
  const top = Math.max(...Object.values(p));
  if (top <= 0) return p;
  return Object.fromEntries(Object.entries(p).map(([k, v]) => [k, (v / top) * 4.5])) as Profile;
}

/** The Palate Journal's part of /defter: the ledger, the palate map, what to try next, the entries. */
export function PalateJournal() {
  const { journal, creations, world, pick, zero } = usePrefs();
  const say = useSay();
  const [open, setOpen] = useState<SheetOpen | null>(null);
  const find = (id: string) => findCocktail(id, creations);
  const palate = useMemo(() => palateOf(journal, (id) => findCocktail(id, creations)), [journal, creations]);
  const base = useMemo(() => baseOf(COCKTAILS), []);
  const dna = garnishDna(palate, base);
  const stats = useMemo(() => statsOf(journal), [journal]);
  const next = useMemo(() => {
    if (!palate) return [];
    const list = allCocktails(world, creations).filter((c) => !c.author);
    return nextDrinks(palate, list, new Set(journal.map((e) => e.drink)), 3, zero);
  }, [palate, world, creations, journal, zero]);
  const fav = stats.favourite ? find(stats.favourite) : undefined;

  return (
    <section className="section palate" id="damak">
      <div className="journal-head">
        <h2>{say(JW.title)}</h2>
        <button className="btn small" onClick={() => setOpen({})}>
          {PEN} {say(JW.newEntry)}
        </button>
      </div>
      <p className="palate-sub">{say(JW.sub)}</p>

      {journal.length > 0 && (
        <dl className="journal-ledger palate-ledger">
          <div><dt>{say(JW.ledgerMade)}</dt><dd>{stats.made}</dd></div>
          <div><dt>{say(JW.ledgerHad)}</dt><dd>{stats.had}</dd></div>
          <div><dt>{say(JW.ledgerAvg)}</dt><dd>{stats.average ?? "–"}{stats.average && <small>/5</small>}</dd></div>
          <div>
            <dt>{say(JW.ledgerFav)}</dt>
            <dd className="palate-fav">{fav ? <span lang={nameLang(fav.name)}>{pick(fav.name)}</span> : "–"}</dd>
          </div>
        </dl>
      )}

      <div className="palate-map">
        <div className="palate-radar">
          {palate ? (
            // a palate is an average, so it sits near the middle: drawn to the radar's reach, its shape shows
            <FlavorRadar profile={reach(palate.profile)} size={240} />
          ) : (
            <svg viewBox="-110 -105 220 210" width="200" height="190" aria-hidden className="radar palate-ghost">
              {[0.25, 0.5, 0.75, 1].map((s) => (
                <circle key={s} r={70 * s} fill="none" stroke="currentColor" strokeOpacity=".18" strokeDasharray="3 4" />
              ))}
            </svg>
          )}
        </div>
        <div className="palate-words">
          {dna ? <GarnishDna dna={dna} /> : <h3>{say(JW.map)}</h3>}
          {palate ? (
            <>
              <p className="palate-lean">{pick(leaningWords(leaningOf(palate, base)))}</p>
              <p className="hint">{say(JW.mapFrom, { n: palate.entries, d: palate.drinks })}</p>
            </>
          ) : (
            <>
              <p>{say(JW.mapWait, { n: PALATE_MIN, k: journal.length })}</p>
              <div className="palate-progress" aria-hidden>
                {Array.from({ length: PALATE_MIN }, (_, i) => (
                  <i key={i} className={i < journal.length ? "on" : ""} />
                ))}
              </div>
            </>
          )}
          {!dna && <p className="hint">{say(JW.dnaWait)}</p>}
        </div>
      </div>

      {journal.length ? (
        <ul className="j-list">
          {journal.map((e) => (
            <EntryCard key={e.id} e={e} onEdit={(x) => setOpen({ entry: x })} />
          ))}
        </ul>
      ) : (
        <p className="journal-empty">{say(JW.empty)}</p>
      )}

      {next.length > 0 && (
        <>
          <h3 className="palate-next">{say(JW.next)}</h3>
          <div className="grid">{next.map((c) => <CocktailCard key={c.id} c={c} />)}</div>
        </>
      )}

      {open && <JournalSheet open={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
