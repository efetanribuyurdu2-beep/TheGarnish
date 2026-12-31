"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { playTransitionSfx } from "@/lib/sfx";
import { COCKTAILS } from "@/core/data/cocktails";
import type { Cocktail, L, Lang, PaletteId, SeasonId, WorldId } from "@/core/types";
import { DEFAULT_PARTY, type PartyPlan } from "@/lib/party";
import { tr as translate, type UIKey } from "@/lib/ui";
import { badgeKey, seasonById } from "@/lib/seasons";
import { COOKIE, cookieLine, encodeShown, type Shown } from "@/lib/prefsCookie";
import { cleanJournal, upsertEntry, type JournalEntry } from "@/lib/palate";
import { cleanMastery, stampFor, type Mastery, type NewStamp } from "@/lib/mastery";
import { isUnit, type Unit } from "@/lib/units";
import { cleanShopping } from "@/lib/bar";
import { cleanPrefs } from "@/lib/prefsClean";

interface Prefs {
  world: WorldId | null;
  palette: PaletteId;
  lang: Lang;
  favourites: string[];
  bar: string[];
  creations: Cocktail[];
  zero: boolean; // alcohol-free mode: every recipe shown with zero-proof alternatives
  stamps: Record<string, string>; // cocktail passport: "world:kind" -> ISO date earned
  traveller: string; // name written in the passport
  jazzKey: boolean; // the speakeasy password was given once
  sfx: boolean; // transition sound effects (independent of the music)
  party: PartyPlan; // the party planner's guest list and drinks
  secrets: Record<string, { ing: string; date: string }>; // weekly secret ingredient seals: "2026-W45" -> earned
  badges: Record<string, string>; // season badges for the Journal: "yilbasi-2027" -> ISO date earned
  advent: Record<string, number[]>; // the New Year calendar's opened doors, by the year it counts down to: "2027" -> [1, 2, 5]
  journal: JournalEntry[]; // the Palate Journal: drinks made or had, newest first (src/lib/palate.ts)
  mastery: Mastery; // the Mastery Path's stamps: lesson drink -> the day it was made (src/lib/mastery.ts)
  unit: Unit; // how recipes are measured: ml, oz or cl (in the cookie too: the server draws in it)
  shopping: string[]; // My Bar's shopping list: ingredient ids, in the order they were added (src/lib/bar.ts)
}

export type StampKind = "arrival" | "tasting" | "master";
export const STAMP_KINDS: StampKind[] = ["arrival", "tasting", "master"];

const DEFAULTS: Prefs = { world: null, palette: "noir", lang: "tr", favourites: [], bar: [], creations: [], zero: false, stamps: {}, traveller: "", jazzKey: false, sfx: true, party: DEFAULT_PARTY, secrets: {}, badges: {}, advent: {}, journal: [], mastery: {}, unit: "ml", shopping: [] };
const KEY = "garnish:prefs:v1";

interface Ctx extends Prefs {
  /** localStorage has been read: favourites, My Bar, creations, stamps… are the visitor's (before it, the server's defaults) */
  ready: boolean;
  /** the season the server saw from its date (useSeason starts from it, then reads the visitor's own date) */
  serverSeason: SeasonId | undefined;
  /** the server's clock as it reads it, [year, month 0–11, day, hour, minute]: the first render's date (useToday) */
  serverNow: number[];
  gate: boolean;
  openGate: (open: boolean) => void;
  set: (patch: Partial<Prefs>) => void;
  toggleFav: (id: string) => void;
  toggleBar: (id: string) => void;
  t: (key: UIKey, vars?: Record<string, string | number>) => string;
  pick: (l: L) => string;
  stamp: (world: WorldId, kind: StampKind) => void;
  fresh: { world: WorldId; kind: StampKind } | null; // the stamp just earned (for the toast)
  clearFresh: () => void;
  /** Press this week's wax seal (the secret ingredient challenge). */
  sealSecret: (week: string, ing: string) => void;
  freshSecret: string | null; // the week just sealed (for the toast)
  /** Earn a season's badge (saving one of its drinks while it is on). */
  earnBadge: (key: string) => void;
  freshBadge: string | null; // the badge just earned (for the toast)
  freshMastery: NewStamp | null; // the Mastery Path stamp just earned (for the toast)
  /** Write an entry in the Palate Journal, or rewrite the one with its id. */
  saveEntry: (e: JournalEntry) => void;
  /** Take an entry out of the journal (its photo is dropped by the caller). */
  removeEntry: (id: string) => void;
  /** Travel to a world with its themed transition (the world swaps while the screen is covered). */
  travel: (to: WorldId, patch?: Partial<Prefs>) => void;
  /** from the entry: the visitor is already in the room, so there is no curtain; the page comes up around them */
  enter: (to: WorldId, patch?: Partial<Prefs>) => void;
  transit: { to: WorldId; palette: PaletteId; from: WorldId | null; phase: "in" | "out" } | null;
}

/** Cover and reveal durations of the world transition (ms). */
export const TRANSIT_IN = 750;
export const TRANSIT_OUT = 1050;

/** Entering from the gate (ms): the words go and we step up to the bar, then the page takes over the same room. */
export const ENTER_SWAP = 620;
export const ENTER_OUT = 1150;

const PrefsContext = createContext<Ctx | null>(null);

/** The saved preferences; a first visit keeps what the server drew (its language comes from the browser's Accept-Language). */
function load(first: Prefs): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return first;
    const parsed: unknown = JSON.parse(raw);
    const saved = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
    const journal = cleanJournal(saved.journal);
    // fields this file does not know (a newer feature's) pass through untouched; known ones are checked
    return {
      ...DEFAULTS,
      ...saved,
      ...cleanPrefs(saved, first),
      journal,
      mastery: cleanMastery(saved.mastery, journal),
      unit: isUnit(saved.unit) ? saved.unit : "ml",
      shopping: cleanShopping(saved.shopping),
    };
  } catch {
    return first;
  }
}

/**
 * `initial` is what the server drew the page for (the `garnish` cookie, see prefsCookie.ts):
 * the first render matches the server's HTML exactly, then localStorage fills in the rest.
 */
export function PrefsProvider({ children, initial, season, now }: { children: React.ReactNode; initial: Shown; season?: SeasonId; now: number[] }) {
  const [prefs, setPrefs] = useState<Prefs>(() => ({ ...DEFAULTS, ...initial }));
  const [ready, setReady] = useState(false);
  const [gate, openGate] = useState(false);
  const [fresh, setFresh] = useState<Ctx["fresh"]>(null);
  const [transit, setTransit] = useState<Ctx["transit"]>(null);
  const sfxOn = useRef(DEFAULTS.sfx);
  useEffect(() => {
    sfxOn.current = prefs.sfx;
  }, [prefs.sfx]);

  useEffect(() => {
    setPrefs((p) => load(p));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(prefs));
    } catch {
      /* storage unavailable: preferences live for this visit only */
    }
    const html = document.documentElement;
    html.dataset.world = prefs.world ?? "maison";
    html.dataset.palette = prefs.palette;
    html.lang = prefs.lang;
    // the server draws the next page in this world and language
    const shown: Shown = { world: prefs.world, palette: prefs.palette, lang: prefs.lang, zero: prefs.zero, unit: prefs.unit };
    if (!document.cookie.split("; ").includes(`${COOKIE}=${encodeShown(shown)}`)) document.cookie = cookieLine(shown);
  }, [prefs, ready]);

  const set = useCallback((patch: Partial<Prefs>) => setPrefs((p) => ({ ...p, ...patch })), []);
  const toggle = (key: "favourites" | "bar") => (id: string) =>
    setPrefs((p) => ({ ...p, [key]: p[key].includes(id) ? p[key].filter((x) => x !== id) : [...p[key], id] }));

  const stamp = useCallback((world: WorldId, kind: StampKind) => {
    const key = `${world}:${kind}`;
    setPrefs((p) => {
      if (p.stamps?.[key]) return p;
      if (kind !== "arrival") setTimeout(() => setFresh({ world, kind }), 0); // coming in is stamped without a word: a notice would lie over the bar's first button
      return { ...p, stamps: { ...p.stamps, [key]: new Date().toISOString() } };
    });
  }, []);

  const [freshSecret, setFreshSecret] = useState<string | null>(null);
  const sealSecret = useCallback((week: string, ing: string) => {
    setPrefs((p) => {
      if (p.secrets?.[week]) return p;
      setTimeout(() => setFreshSecret(week), 0);
      return { ...p, secrets: { ...p.secrets, [week]: { ing, date: new Date().toISOString() } } };
    });
  }, []);

  const [freshBadge, setFreshBadge] = useState<string | null>(null);
  const earnBadge = useCallback((key: string) => {
    setPrefs((p) => {
      if (p.badges?.[key]) return p;
      setTimeout(() => setFreshBadge(key), 0);
      return { ...p, badges: { ...p.badges, [key]: new Date().toISOString() } };
    });
  }, []);

  // arriving in a world stamps the passport
  useEffect(() => {
    if (ready && prefs.world) stamp(prefs.world, "arrival");
  }, [ready, prefs.world, stamp]);

  const travel = useCallback((to: WorldId, patch: Partial<Prefs> = {}) => {
    const arrive = () => {
      setPrefs((p) => ({ ...p, ...patch, world: to }));
      openGate(false);
      window.scrollTo({ top: 0 });
    };
    // the sound plays even when motion is reduced (iPhones with "Reduce Motion" on still hear it)
    if (sfxOn.current) playTransitionSfx(to);
    const still = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (still) return arrive();
    setPrefs((p) => {
      setTransit({ to, palette: patch.palette ?? p.palette, from: p.world, phase: "in" });
      return p;
    });
    setTimeout(() => {
      arrive();
      setTransit((t) => (t ? { ...t, phase: "out" } : t));
    }, TRANSIT_IN);
    setTimeout(() => setTransit(null), TRANSIT_IN + TRANSIT_OUT);
  }, []);

  const enter = useCallback((to: WorldId, patch: Partial<Prefs> = {}) => {
    if (sfxOn.current) playTransitionSfx(to);
    openGate(true); // stays over the page until the room behind it is the same one
    setTimeout(() => {
      setPrefs((p) => ({ ...p, ...patch, world: to }));
      window.scrollTo({ top: 0 });
    }, ENTER_SWAP);
    setTimeout(() => openGate(false), ENTER_SWAP + ENTER_OUT);
  }, []);

  // a lesson drink written in the journal as made stamps the Mastery Path
  const [freshMastery, setFreshMastery] = useState<NewStamp | null>(null);
  const saveEntry = useCallback(
    (e: JournalEntry) =>
      setPrefs((p) => {
        const journal = upsertEntry(p.journal ?? [], e);
        const got = stampFor(p.mastery ?? {}, e);
        if (!got) return { ...p, journal };
        setTimeout(() => setFreshMastery(got), 0);
        return { ...p, journal, mastery: { ...p.mastery, [e.drink]: e.date } };
      }),
    [],
  );
  const removeEntry = useCallback((id: string) => setPrefs((p) => ({ ...p, journal: (p.journal ?? []).filter((x) => x.id !== id) })), []);

  const toggleFav = (id: string) => {
    const adding = !prefs.favourites.includes(id);
    toggle("favourites")(id);
    const c = COCKTAILS.find((x) => x.id === id);
    if (adding && c && c.world !== "all") stamp(c.world, "tasting");
    // a season's drink saved while its season is on earns the season's badge
    const season = c?.season && document.documentElement.dataset.season === c.season ? seasonById(c.season) : undefined;
    if (adding && season) earnBadge(badgeKey(season));
  };

  const value = useMemo<Ctx>(
    () => ({
      ...prefs,
      ready,
      serverSeason: season,
      serverNow: now,
      gate,
      openGate,
      set,
      toggleFav,
      toggleBar: toggle("bar"),
      t: (key, vars) => translate(prefs.lang, key, vars),
      pick: (l) => l[prefs.lang],
      stamp,
      fresh,
      clearFresh: () => {
        setFresh(null);
        setFreshSecret(null);
        setFreshBadge(null);
        setFreshMastery(null);
      },
      sealSecret,
      freshSecret,
      earnBadge,
      freshBadge,
      freshMastery,
      saveEntry,
      removeEntry,
      travel,
      enter,
      transit,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [prefs, ready, gate, set, fresh, stamp, travel, enter, transit, sealSecret, freshSecret, earnBadge, freshBadge, freshMastery, season, now],
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside PrefsProvider");
  return ctx;
}
