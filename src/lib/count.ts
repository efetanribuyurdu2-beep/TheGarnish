/**
 * Counting, the browser's side (roadmap 0.6). <Counter> in Shell starts it; anything on a page can
 * then call `count()`. Events wait a moment and leave together for /api/olay as a beacon, so closing
 * the page loses nothing; errors go the same way (`reportError`).
 *
 * What a device keeps: a random visit id for this tab only (sessionStorage), the day it first came and
 * the last day it said so (localStorage; "came back on day 7" without knowing who). Nothing else, no
 * cookie. The rules for what is sent are in src/lib/metrics.ts.
 *
 * Who is not counted: a device whose visitor said "do not count me" (footer, `setCounting(false)`:
 * then nothing at all leaves it), a browser asking not to be tracked (Global Privacy Control or Do Not
 * Track: errors only), and automated browsers (unless a test says otherwise, `window.__garnishCount`).
 */
import { MAX_EVENTS, MAX_ERRORS, UNCOUNTED, cleanQuery, daysBetween, deviceOf, errorRecord, FIRST_KEPT, isDay, localDay, pageOf, refOf, type ErrorIn, type ErrorKind, type EventIn, type Kind } from "@/lib/metrics";
import type { WorldId } from "@/core/types";

const OFF = "garnish:count"; // "off": this device sends nothing
const FIRST = "garnish:first"; // the day this device first came
const SEEN = "garnish:seen"; // the last day it said "here today"
const VISIT = "garnish:visit"; // this tab's visit (sessionStorage)
const REFD = "garnish:ref"; // where this tab's visit came from has been counted

const RELEASE = process.env.GARNISH_RELEASE || "dev";

type Context = { world?: WorldId; lang?: "tr" | "en"; zero?: boolean };
let ctx: Context = {};
let started = false;
let usage = false; // counting what visitors do
let errorsOn = false; // reporting errors
let visit = "";
let queue: EventIn[] = [];
let errors: ErrorIn[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;
const reported = new Set<string>();
let reportedN = 0;

declare global {
  interface Window {
    __gErr?: { push: (e: unknown) => unknown };
    __garnishCount?: boolean;
  }
}

function local(key: string, value?: string | null) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
  return null;
}

function newId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  const b = Array.from({ length: 16 }, () => Math.floor(Math.random() * 256));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = b.map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** Whether this device counts (the footer's switch). */
export function countingOn(): boolean {
  return local(OFF) !== "off";
}

/** The footer's switch: off forgets the first day and sends nothing more from this device. */
export function setCounting(on: boolean) {
  if (on) {
    local(OFF, null);
    started = false;
    startCounting();
  } else {
    local(OFF, "off");
    local(FIRST, null);
    local(SEEN, null);
    usage = false;
    errorsOn = false;
    queue = [];
    errors = [];
  }
}

/** What the page is in right now (from the preferences): every event carries it. */
export function setContext(c: Context) {
  ctx = c;
}

/** Once, from <Counter>: decides what this device sends and takes over the errors caught before the page woke up (the boot script's `__gErr`). */
export function startCounting() {
  if (started || typeof window === "undefined") return;
  started = true;
  const robot = navigator.webdriver && window.__garnishCount !== true;
  const off = !countingOn();
  const asked = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true || navigator.doNotTrack === "1";
  errorsOn = !robot && !off;
  usage = errorsOn && !asked;
  if (usage) {
    try {
      visit = sessionStorage.getItem(VISIT) || "";
      if (!visit) {
        visit = newId();
        sessionStorage.setItem(VISIT, visit);
      }
    } catch {
      visit = newId();
    }
  }
  const early = window.__gErr;
  window.__gErr = { push: (e: unknown) => reportError(e) };
  if (Array.isArray(early)) early.forEach((e) => reportError(e));
  addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flush());
}

/** "Here today", once a day per device, with the day it first came. */
function hereToday() {
  const today = localDay(new Date());
  if (local(SEEN) === today) return;
  let first = local(FIRST);
  if (!isDay(first) || daysBetween(first, today) < 0 || daysBetween(first, today) > FIRST_KEPT) {
    first = today;
    local(FIRST, first);
  }
  if (local(FIRST) !== first) return; // storage refused: without it a return cannot be told from a first visit
  local(SEEN, today);
  push({ k: "day", f: first, y: today });
}

function push(e: EventIn) {
  if (!usage) return;
  queue.push({ ...e, ...(ctx.world ? { w: ctx.world } : {}), ...(ctx.lang ? { l: ctx.lang } : {}), ...(ctx.zero !== undefined ? { z: ctx.zero } : {}) });
  schedule();
}

function schedule() {
  if (queue.length >= 20) return flush();
  clearTimeout(timer);
  timer = setTimeout(flush, 2500);
}

/** Count something a visitor did. Does nothing on a device that does not count, or on the owner's own pages. */
export function count(k: Kind, data: Omit<EventIn, "k"> = {}) {
  if (!usage || UNCOUNTED(location.pathname)) return;
  push({ k, ...data });
}

/** A page was opened: its template, the drink or bottle it shows, and for the first page of a visit where it came from. */
export function countView(path: string) {
  if (!usage || UNCOUNTED(path)) return;
  hereToday();
  const { page, d } = pageOf(path);
  let r: string | undefined;
  try {
    if (!sessionStorage.getItem(REFD)) {
      sessionStorage.setItem(REFD, "1");
      r = refOf(document.referrer, location.search, location.hostname);
    }
  } catch {
    /* no sessionStorage: no referrer either */
  }
  const app = matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  push({ k: "view", p: page, ...(d ? { d } : {}), ...(r ? { r } : {}), ...(app ? { x: "app" } : {}) });
}

const searched = new Map<string, { q: string; t?: ReturnType<typeof setTimeout> }>();

/** A search, once the visitor stops typing (where: "list" on /cocktails, "menu" in the Garnish menu); the same words twice in a row count once. */
export function countSearch(where: "list" | "menu", q: string, n: number) {
  const s = searched.get(where) ?? { q: "" };
  searched.set(where, s);
  clearTimeout(s.t);
  const clean = cleanQuery(q);
  if (!clean || clean.length < 2) return;
  s.t = setTimeout(() => {
    if (clean === s.q) return;
    s.q = clean;
    count("search", { q: clean, n: Math.min(n, 999), x: where });
  }, 1200);
}

/** An error from this page (window errors, the error boundaries). The same error once per tab, at most eight. */
export function reportError(e: unknown, kind: ErrorKind = "client", digest?: string) {
  if (typeof window === "undefined") return;
  if (!started) {
    // before <Counter> woke up: the boot script's list keeps it
    window.__gErr?.push(e);
    return;
  }
  if (!errorsOn || navigator.onLine === false || UNCOUNTED(location.pathname)) return;
  const r = errorRecord(e, kind, { p: pageOf(location.pathname).page, w: ctx.world, v: RELEASE, g: digest });
  if (!r || reported.has(r.fp) || reportedN >= 8) return;
  reported.add(r.fp);
  reportedN++;
  errors.push(r);
  clearTimeout(timer);
  timer = setTimeout(flush, 800);
}

/** Send what waits: a beacon (text/plain keeps it a simple request), fetch with keepalive where there is none. */
export function flush() {
  clearTimeout(timer);
  if (!queue.length && !errors.length) return;
  const short = typeof screen !== "undefined" ? Math.min(screen.width, screen.height) : 1024;
  const touch = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
  const events = queue.splice(0, MAX_EVENTS);
  const errs = errors.splice(0, MAX_ERRORS);
  const body = JSON.stringify({ ...(events.length ? { visit, events } : {}), ...(errs.length ? { errors: errs } : {}), dv: deviceOf(short, touch) });
  if (queue.length || errors.length) timer = setTimeout(flush, 500);
  try {
    if (navigator.sendBeacon?.("/api/olay", new Blob([body], { type: "text/plain" }))) return;
  } catch {
    /* fall back to fetch */
  }
  fetch("/api/olay", { method: "POST", body, keepalive: true, headers: { "content-type": "text/plain" } }).catch(() => {});
}

/**
 * For the boot script (layout.tsx), before anything else runs: errors thrown before the page wakes up
 * (a hydration mismatch is one) wait in `__gErr` for startCounting().
 */
export const ERROR_BOOT = `window.__gErr=window.__gErr||[];addEventListener("error",function(e){var q=window.__gErr;q&&q.push(e.error||e.message)});addEventListener("unhandledrejection",function(e){var q=window.__gErr;q&&q.push(e.reason)});`;
