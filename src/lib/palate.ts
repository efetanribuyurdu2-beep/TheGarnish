/**
 * Damak Defteri (the Palate Journal, roadmap 1.4): the drinks a visitor made or had, with a
 * rating, a note, a place and their own photo, and what those say about their palate.
 * Pure: the entries are checked here (they come back from localStorage, later from an account),
 * the palate map is worked out here, and the drinks to try next are chosen here
 * (tests/palate.test.mjs). The photos themselves live in IndexedDB (src/lib/photoStore.ts).
 */
import { analyse } from "@/core/balance";
import { pour } from "@/core/zero";
import type { Cocktail, Flavor, L, Profile } from "@/core/types";

const l = (tr: string, en: string): L => ({ tr, en });

export const AXES: Flavor[] = ["sweet", "sour", "bitter", "strong", "fresh", "aromatic"];

export interface JournalEntry {
  id: string;
  drink: string; // a cocktail's id (the site's, or the visitor's own "my-…")
  zero?: boolean; // the alcohol-free version
  kind: "made" | "had"; // made at home, or had somewhere
  rating: number; // 0 = not rated, 1..5
  note: string;
  place?: string; // where it was had
  date: string; // YYYY-MM-DD, the visitor's own day
  photo?: boolean; // a photo is kept under the entry's id (photoStore)
  servings?: number; // how many were made (from Guided Making)
}

export const NOTE_MAX = 600;
export const PLACE_MAX = 60;
export const JOURNAL_MAX = 2000;

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9-]{1,60}$/;

/** A new entry's id: the time and a little chance, so two entries made in one second still differ. */
export const entryId = (now: number, rnd: number) => `j${now.toString(36)}${Math.floor(rnd * 1296).toString(36).padStart(2, "0")}`;

/** "2026-12-15" from a date, in the visitor's own day (the browser's clock, never the server's). */
export const dayOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const text = (x: unknown, max: number) =>
  typeof x === "string"
    ? x
        .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
        .trim()
        .slice(0, max)
    : "";

/** One entry as it should be, or null: whatever comes back from storage is checked, never trusted. */
export function cleanEntry(x: unknown): JournalEntry | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  if (typeof o.id !== "string" || !ID.test(o.id)) return null;
  if (typeof o.drink !== "string" || !ID.test(o.drink)) return null;
  if (typeof o.date !== "string" || !DATE.test(o.date)) return null;
  const rating = typeof o.rating === "number" && Number.isFinite(o.rating) ? Math.max(0, Math.min(5, Math.round(o.rating))) : 0;
  const e: JournalEntry = { id: o.id, drink: o.drink, kind: o.kind === "had" ? "had" : "made", rating, note: text(o.note, NOTE_MAX), date: o.date };
  if (o.zero === true) e.zero = true;
  const place = text(o.place, PLACE_MAX);
  if (place) e.place = place;
  if (o.photo === true) e.photo = true;
  if (typeof o.servings === "number" && o.servings >= 1 && o.servings <= 12) e.servings = Math.round(o.servings);
  return e;
}

/** The whole journal: clean entries, one per id, newest first, at most JOURNAL_MAX. */
export function cleanJournal(x: unknown): JournalEntry[] {
  if (!Array.isArray(x)) return [];
  const seen = new Set<string>();
  const out: JournalEntry[] = [];
  for (const raw of x) {
    const e = cleanEntry(raw);
    if (!e || seen.has(e.id)) continue;
    seen.add(e.id);
    out.push(e);
  }
  return sortEntries(out).slice(0, JOURNAL_MAX);
}

/** Newest first: by day, then by id (which grows with time). */
export const sortEntries = (list: JournalEntry[]) => [...list].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

/** Adds an entry, or replaces the one with its id. */
export const upsertEntry = (list: JournalEntry[], e: JournalEntry) => sortEntries([e, ...list.filter((x) => x.id !== e.id)]).slice(0, JOURNAL_MAX);

// ───────────────────────────────────────────── the palate

/** How much a rating says "more like this": a 5 three times a 3, a 1 nothing; unrated a little. */
export const WEIGHT = [0.75, 0, 0.25, 1, 2, 3];

/** A drink's taste as the engine reads it, in the version that was poured. */
export function drinkProfile(c: Cocktail, zero = false): Profile {
  const d = pour(c, zero).c;
  return analyse(d.parts, d.method).profile;
}

export interface Palate {
  profile: Profile; // 0..5 on each axis, like a drink's
  entries: number; // the entries it was drawn from
  drinks: number; // how many different drinks
  rated: number;
  ratedDrinks: number; // distinct, resolved drinks with stars
  liked: boolean; // at least one rating of four or five
  avoid: Profile | null; // the drinks rated 1 or 2, if any
}

/** Entries needed before the map is drawn: before that it would be one drink's shape. */
export const PALATE_MIN = 3;

/**
 * The palate map: every entry's drink, weighted by how much it was liked (WEIGHT), averaged
 * axis by axis. `find` turns an id into the drink (the site's or the visitor's own); entries
 * whose drink is gone are left out. Null until PALATE_MIN entries can be read.
 */
export function palateOf(entries: JournalEntry[], find: (id: string) => Cocktail | undefined): Palate | null {
  const sum = Object.fromEntries(AXES.map((k) => [k, 0])) as Profile;
  const bad = Object.fromEntries(AXES.map((k) => [k, 0])) as Profile;
  let w = 0;
  let n = 0;
  let nBad = 0;
  let rated = 0;
  const ratedDrinks = new Set<string>();
  let liked = false;
  const drinks = new Set<string>();
  const cache = new Map<string, Profile>();
  for (const e of entries) {
    const c = find(e.drink);
    if (!c) continue;
    const key = `${e.drink}${e.zero ? ".0" : ""}`;
    let p = cache.get(key);
    if (!p) cache.set(key, (p = drinkProfile(c, e.zero)));
    n++;
    drinks.add(e.drink);
    if (e.rating) {
      rated++;
      ratedDrinks.add(e.drink);
      if (e.rating >= 4) liked = true;
    }
    const wt = WEIGHT[e.rating] ?? 0;
    for (const k of AXES) sum[k] += p[k] * wt;
    w += wt;
    if (e.rating === 1 || e.rating === 2) {
      nBad++;
      for (const k of AXES) bad[k] += p[k];
    }
  }
  if (n < PALATE_MIN || w === 0) return null;
  const profile = Object.fromEntries(AXES.map((k) => [k, Math.round((sum[k] / w) * 100) / 100])) as Profile;
  const avoid = nBad ? (Object.fromEntries(AXES.map((k) => [k, Math.round((bad[k] / nBad) * 100) / 100])) as Profile) : null;
  return { profile, entries: n, drinks: drinks.size, rated, ratedDrinks: ratedDrinks.size, liked, avoid };
}

/**
 * The average drink and how far drinks spread on each axis: what "more sour than most" is
 * measured against. The engine's axes do not spread alike (sour stays near 1, aromatic runs
 * to 5), so a palate is read in spreads from the average, not in raw points.
 */
export interface Base {
  mean: Profile;
  spread: Profile;
}
export function baseOf(list: Cocktail[]): Base {
  const ps = list.map((c) => drinkProfile(c));
  const mean = Object.fromEntries(AXES.map((k) => [k, ps.length ? ps.reduce((s, p) => s + p[k], 0) / ps.length : 0])) as Profile;
  const spread = Object.fromEntries(
    AXES.map((k) => [k, Math.max(0.1, ps.length ? Math.sqrt(ps.reduce((s, p) => s + (p[k] - mean[k]) ** 2, 0) / ps.length) : 1)]),
  ) as Profile;
  return { mean, spread };
}

export interface Leaning {
  more: Flavor[]; // one or two axes the palate reaches for, most first
  less: Flavor | null; // the axis it keeps away from (its disliked drinks', or its lowest against the average)
}

/** What the palate leans to, against the average drink. */
export function leaningOf(p: Palate, base: Base): Leaning {
  const z = (q: Profile, k: Flavor) => (q[k] - base.mean[k]) / base.spread[k];
  const diff = AXES.map((k) => ({ k, d: z(p.profile, k) })).sort((a, b) => b.d - a.d || AXES.indexOf(a.k) - AXES.indexOf(b.k));
  const more = diff.filter((x) => x.d > 0.15).slice(0, 2).map((x) => x.k);
  if (!more.length) more.push(diff[0].k);
  let less: Flavor | null = null;
  if (p.avoid) {
    const a = AXES.map((k) => ({ k, d: z(p.avoid!, k) })).filter((x) => !more.includes(x.k)).sort((x, y) => y.d - x.d);
    if (a[0] && a[0].d > 0.2) less = a[0].k;
  }
  if (!less) {
    const low = diff[diff.length - 1];
    if (low.d < -0.2 && !more.includes(low.k)) less = low.k;
  }
  return { more, less };
}

/** The words for an axis inside a sentence: "ekşi", "sert". */
export const TASTE: Record<Flavor, L> = {
  sweet: l("tatlı", "sweet"),
  sour: l("ekşi", "sour"),
  bitter: l("acı", "bitter"),
  strong: l("sert", "strong"),
  fresh: l("ferah", "fresh"),
  aromatic: l("aromatik", "aromatic"),
};

/** "Damağın ekşi ve ferah içkilere yatkın; acı olanlara daha az." */
export function leaningWords(lean: Leaning): L {
  const and = (xs: Flavor[], lang: "tr" | "en") => xs.map((k) => TASTE[k][lang]).join(lang === "tr" ? " ve " : " and ");
  const tr = `Damağın ${and(lean.more, "tr")} içkilere yatkın${lean.less ? `; ${TASTE[lean.less].tr} olanlara daha az` : ""}.`;
  const en = `Your palate leans to ${and(lean.more, "en")} drinks${lean.less ? `, less to ${TASTE[lean.less].en} ones` : ""}.`;
  return l(tr, en);
}

/**
 * Drinks to try next: the ones nearest the palate (axis by axis) that are not in the journal
 * yet, and not too near what was disliked. `list` keeps its order for ties (the world's own first).
 */
export function nextDrinks(p: Palate, list: Cocktail[], tried: Set<string>, n = 3, zero = false): Cocktail[] {
  const dist = (a: Profile, b: Profile) => Math.sqrt(AXES.reduce((s, k) => s + (a[k] - b[k]) ** 2, 0));
  return list
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => !tried.has(c.id))
    .map(({ c, i }) => {
      const q = drinkProfile(c, zero);
      // a drink as near the disliked ones as the liked is pushed back
      const away = p.avoid ? Math.max(0, 1.2 - dist(q, p.avoid)) : 0;
      return { c, i, s: dist(q, p.profile) + away };
    })
    .sort((a, b) => a.s - b.s || a.i - b.i)
    .slice(0, n)
    .map((x) => x.c);
}

// ───────────────────────────────────────────── the ledger

export interface JournalStats {
  made: number;
  had: number;
  drinks: number;
  average: number | null; // of the rated entries, one decimal
  favourite: string | null; // the drink rated best on average (two entries beat one at the same rating)
}

export function statsOf(entries: JournalEntry[]): JournalStats {
  const by = new Map<string, { sum: number; n: number }>();
  let rated = 0;
  let total = 0;
  for (const e of entries) {
    if (!e.rating) continue;
    rated++;
    total += e.rating;
    const x = by.get(e.drink) ?? { sum: 0, n: 0 };
    x.sum += e.rating;
    x.n++;
    by.set(e.drink, x);
  }
  let favourite: string | null = null;
  let best = -1;
  for (const [id, x] of by) {
    const s = x.sum / x.n + x.n * 0.01;
    if (s > best) {
      best = s;
      favourite = id;
    }
  }
  return {
    made: entries.filter((e) => e.kind === "made").length,
    had: entries.filter((e) => e.kind === "had").length,
    drinks: new Set(entries.map((e) => e.drink)).size,
    average: rated ? Math.round((total / rated) * 10) / 10 : null,
    favourite: best >= 3 ? favourite : null,
  };
}
