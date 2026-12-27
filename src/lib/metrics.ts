/**
 * Counting without knowing anyone (roadmap 0.6). The rules shared by the browser (src/lib/count.ts),
 * the endpoint (/api/olay), the server's error hook (src/instrumentation.ts) and the tests: what a
 * page counts as, how a search is kept, how an error is cut down to something safe to store, and the
 * check every batch passes before it reaches the database (which checks it again:
 * supabase/migrations/0001_site_metrics.sql).
 *
 * Nothing here identifies a person: no name, address, IP, cookie or device id. A visit is a random id
 * one browser tab keeps (sessionStorage); the only thing a device remembers is the day it first came
 * (for "came back on day 7"), which thousands of people share.
 *
 * Pure: no window, no data imports, so it runs in Node for the tests.
 */
import { fold } from "@/lib/fold";
import type { WorldId } from "@/core/types";

export const KINDS = ["view", "day", "travel", "search", "fav", "make", "share", "zero", "create", "music", "pdf", "fal"] as const;
export type Kind = (typeof KINDS)[number];
export const WORLD_IDS: readonly WorldId[] = ["maison", "anatolia", "cosmos", "jazz", "sakura", "alchemist", "tiki", "boreal", "riviera"];
export const DEVICES = ["phone", "tablet", "desktop"] as const;
export type Device = (typeof DEVICES)[number];
export const BROWSERS = ["chrome", "safari", "firefox", "edge", "samsung", "opera", "inapp", "other"] as const;
export type Browser = (typeof BROWSERS)[number];
export const ERROR_KINDS = ["client", "boundary", "server"] as const;
export type ErrorKind = (typeof ERROR_KINDS)[number];

/** Limits, the same in the database. */
export const MAX_EVENTS = 30; // per batch
export const MAX_ERRORS = 5; // per batch
export const MAX_BODY = 16_000; // bytes of one batch

/**
 * One thing that happened, as it travels (short keys keep a beacon small):
 * k kind · p page template · d the drink, bottle, world, channel… · x a second detail (the world left,
 * where a search was made, the share channel, "app" for a page opened in the home-screen app) · w world · l language · z 0% on · r where the visit came
 * from (host only, or utm_source) · q a search, folded · n its results · f the day this device first came ·
 * y the device's today (the two only on the daily "day" event).
 */
export type EventIn = {
  k: Kind;
  p?: string;
  d?: string;
  x?: string;
  w?: WorldId;
  l?: "tr" | "en";
  z?: boolean;
  r?: string;
  q?: string;
  n?: number;
  f?: string;
  y?: string;
};

/** An error, cut down: k kind · fp fingerprint · m message · s stack (frames only) · p page · w world · v release · g Next's digest. */
export type ErrorIn = {
  k: ErrorKind;
  fp: string;
  m: string;
  s?: string;
  p?: string;
  w?: WorldId;
  v?: string;
  g?: string;
};

export type Batch = {
  visit?: string;
  dv?: Device;
  browser: Browser;
  events: EventIn[];
  errors: ErrorIn[];
};

/* ─────────────── pages */

const PAGES = new Set(["cocktails", "cellar", "atelier", "lineage", "concierge", "bar", "party", "secret", "season", "takvim", "glass-ice", "ustalik", "defter", "worlds", "book", "collection", "offline", "fal", "shot", "rehber"]);
const ID = /^[a-z0-9-]{1,48}$/;

/**
 * What a page counts as: its template and, for a drink or a bottle, which one. A shared link's code is
 * never kept (a visitor's own creation carries their passport name): `/r/[code]` with the site drink it
 * names, or "own"; the same for a New Year card (`/kart/[code]`, its sender's name never kept).
 */
export function pageOf(path: string): { page: string; d?: string } {
  const parts = path.split(/[?#]/)[0].split("/").filter(Boolean);
  if (!parts.length) return { page: "/" };
  const [top, id, more] = parts;
  if (more !== undefined) return { page: "/other" };
  if ((top === "cocktails" || top === "cellar") && id !== undefined) return { page: `/${top}/[id]`, ...(ID.test(id) ? { d: id } : {}) };
  if ((top === "r" || top === "kart") && id !== undefined) {
    let code = id;
    try {
      code = decodeURIComponent(id);
    } catch {
      /* keep it as it came */
    }
    const drink = code.split(".")[0];
    return { page: `/${top}/[code]`, ...(code.startsWith("~") ? { d: "own" } : ID.test(drink) ? { d: drink } : {}) };
  }
  if (PAGES.has(top) && id === undefined) return { page: `/${top}` };
  return { page: "/other" };
}

/** Never counted: the owner's own numbers. */
export const UNCOUNTED = (path: string) => path === "/olcum" || path.startsWith("/olcum/");

/* ─────────────── searches */

/**
 * A search as it is kept: folded ("Kına" → "kina"), at most 32 characters. Something that looks like
 * an email address or a phone number is not kept at all.
 */
export function cleanQuery(q: string): string | null {
  if (q.includes("@") || (q.match(/\p{N}/gu)?.length ?? 0) >= 5) return null;
  const f = fold(q).replace(/\s+/g, " ").slice(0, 32).trim();
  return f || null;
}

/* ─────────────── where the visit came from */

/** The referring site's host (no path, no query), or the campaign's `utm_source`; nothing for our own pages. */
export function refOf(referrer: string, search: string, ownHost: string): string | undefined {
  const utm = new URLSearchParams(search).get("utm_source");
  if (utm) {
    const s = fold(utm).replace(/\s+/g, "-").slice(0, 40);
    if (/^[a-z0-9-]+$/.test(s)) return `utm:${s}`;
  }
  if (!referrer) return undefined;
  try {
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
    if (!host || host === ownHost.toLowerCase().replace(/^www\./, "")) return undefined;
    return /^[a-z0-9.-]{1,60}$/.test(host) ? host : undefined;
  } catch {
    return undefined;
  }
}

/* ─────────────── device and browser (coarse on purpose) */

/** By the screen's short side: a phone under 600 px, a tablet under 1000 px with a touch screen, else a desktop. */
export function deviceOf(shortSide: number, touch: boolean): Device {
  if (shortSide < 600) return "phone";
  if (shortSide < 1000 && touch) return "tablet";
  return "desktop";
}

/** The browser's family from its user agent (read on the server, never stored as it is). In-app browsers first: a page opened from Instagram or WhatsApp cannot print. */
export function browserOf(ua: string): Browser {
  if (/FBAN|FBAV|Instagram|WhatsApp|Line\/|Twitter|TikTok|musical_ly|Snapchat|Pinterest|LinkedInApp|GSA\//.test(ua)) return "inapp";
  if (/Edg(e|A|iOS)?\//.test(ua)) return "edge";
  if (/OPR\/|Opera|OPT\//.test(ua)) return "opera";
  if (/SamsungBrowser/.test(ua)) return "samsung";
  if (/Firefox\/|FxiOS/.test(ua)) return "firefox";
  if (/Chrome\/|CriOS|Chromium/.test(ua)) return "chrome";
  if (/Safari\//.test(ua) && /Version\//.test(ua)) return "safari";
  if (/iPhone|iPad|Macintosh/.test(ua) && /AppleWebKit/.test(ua)) return "safari"; // a home-screen app has no "Safari/"
  return "other";
}

/** Robots, link previews, scripts and headless browsers are not visitors. */
export function isBot(ua: string): boolean {
  return !ua || /bot\b|bot\/|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|lighthouse|pingdom|uptime|curl\/|wget|python|node-fetch|undici|axios|go-http|java\/|okhttp|httpclient/i.test(ua);
}

/* ─────────────── days */

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ms = (d: string) => Date.parse(`${d}T00:00:00Z`);

/** The local calendar day, as YYYY-MM-DD. */
export function localDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function daysBetween(a: string, b: string): number {
  return Math.round((ms(b) - ms(a)) / 86_400_000);
}

export function isDay(s: unknown): s is string {
  if (typeof s !== "string" || !DAY.test(s)) return false;
  const t = ms(s);
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s;
}

/** How long a device remembers its first day (13 months, then it starts again). */
export const FIRST_KEPT = 400;

/* ─────────────── errors */

/** Errors that say nothing about our code: other people's scripts, extensions, the browser's own noise. */
export function ignorable(message: string, stack = ""): boolean {
  return (
    !message.trim() ||
    /^(Uncaught )?Script error\.?$/i.test(message.trim()) ||
    /ResizeObserver loop/i.test(message) ||
    /(chrome|moz|safari(-web)?)-extension:/i.test(message + stack) ||
    /AbortError|The (user|operation) (was )?abort/i.test(message) ||
    /NEXT_(NOT_FOUND|REDIRECT)|NEXT_HTTP_ERROR_FALLBACK/.test(message)
  );
}

/**
 * Cut a message or stack down to what is safe to keep: addresses lose their query and hash, a shared
 * link loses its code (it can carry a recipe and its sharer's name), email addresses and long numbers go.
 */
export function scrub(s: string, max: number, stack = false): string {
  let out = s
    .replace(/\b(https?:\/\/)[^\s)'"<>]+/g, (u) => {
      try {
        const x = new URL(u.replace(/:\d+:\d+$/, ""));
        const pos = u.match(/:\d+:\d+$/)?.[0] ?? "";
        return `${x.host}${x.pathname}${pos}`;
      } catch {
        return "url";
      }
    })
    .replace(/(\/r\/)[^\s/)'"?#<>]+/g, "$1…")
    .replace(/([\w/.\]-])\?[^\s)'"<>:]*/g, "$1")
    .replace(/[^\s@'"<>()]+@[^\s@'"<>()]+\.[a-z]{2,}/gi, "…@…");
  if (!stack) out = out.replace(/\d{6,}/g, "…");
  return out.slice(0, max);
}

/** Only the stack's frames (no repeated message), at most twelve. */
export function framesOf(stack: string): string {
  return stack
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => /:\d+:\d+\)?$/.test(l) || /^at /.test(l))
    .slice(0, 12)
    .join("\n");
}

/** FNV-1a, twice with two seeds: 16 hex characters, the same in the browser and on the server. */
export function hash16(s: string): string {
  const fnv = (seed: number) => {
    let h = seed >>> 0;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, "0");
  };
  return fnv(0x811c9dc5) + fnv(0x01000193 ^ 0x5bd1e995);
}

/** The same error from the same place counts as one row a day, however often it happens. */
export function fingerprint(kind: ErrorKind, message: string, stack = ""): string {
  const norm = message.replace(/\d{4,}/g, "0").replace(/\s+/g, " ").slice(0, 200);
  const frame = (stack.split("\n").find((l) => /:\d+:\d+/.test(l)) ?? "").replace(/^\s*at\s+/, "").trim();
  return hash16(`${kind}|${norm}|${frame}`);
}

/** Whatever was thrown, as an error worth keeping; null for noise. */
export function errorRecord(e: unknown, kind: ErrorKind, extra: { p?: string; w?: WorldId; v?: string; g?: string } = {}): ErrorIn | null {
  let message = "";
  let stack = "";
  if (e instanceof Error) {
    message = e.name && e.name !== "Error" ? `${e.name}: ${e.message}` : e.message;
    stack = e.stack ?? "";
  } else if (typeof e === "string") message = e;
  else if (e && typeof e === "object" && "message" in e) message = String((e as { message: unknown }).message);
  else message = String(e);
  if (ignorable(message, stack)) return null;
  const m = scrub(message, 300);
  const s = scrub(framesOf(stack), 1500, true);
  const g = extra.g && /^[A-Za-z0-9_]{1,32}$/.test(extra.g) ? extra.g : undefined;
  return {
    k: kind,
    fp: fingerprint(kind, m, s),
    m,
    ...(s ? { s } : {}),
    ...(extra.p ? { p: extra.p } : {}),
    ...(extra.w ? { w: extra.w } : {}),
    ...(extra.v ? { v: extra.v } : {}),
    ...(g ? { g } : {}),
  };
}

/** A server route's file path as a page template: "/app/cocktails/[id]/page" → "/cocktails/[id]". */
export function routeTemplate(routePath: string): string {
  const p = routePath.replace(/^\/?(src\/)?app(?=\/)/, "").replace(/\/(page|route)$/, "") || "/";
  return /^\/[a-z0-9/[\]-]{0,40}$/.test(p) ? p : "/other";
}

/* ─────────────── the endpoint's check */

const PAGE = /^\/[a-z0-9/[\]-]{0,40}$/;
const D = /^[a-z0-9:_-]{1,48}$/;
const X = /^[a-z0-9:_-]{1,24}$/;
const REF = /^[a-z0-9.:-]{1,60}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RELEASE = /^[a-z0-9]{1,12}$/;
const has = <T extends string>(list: readonly T[], v: unknown): v is T => typeof v === "string" && (list as readonly string[]).includes(v);
const str = (v: unknown, re: RegExp) => (typeof v === "string" && re.test(v) ? v : undefined);

function readEvent(e: unknown, today: string): EventIn | null {
  if (!e || typeof e !== "object") return null;
  const o = e as Record<string, unknown>;
  if (!has(KINDS, o.k)) return null;
  const out: EventIn = { k: o.k };
  const p = str(o.p, PAGE);
  if (p) out.p = p;
  const d = str(o.d, D);
  if (d) out.d = d;
  const x = str(o.x, X);
  if (x) out.x = x;
  if (has(WORLD_IDS, o.w)) out.w = o.w;
  if (o.l === "tr" || o.l === "en") out.l = o.l;
  if (typeof o.z === "boolean") out.z = o.z;
  const r = str(o.r, REF);
  if (r) out.r = r;
  if (o.k === "search") {
    const q = typeof o.q === "string" ? cleanQuery(o.q) : null;
    if (!q) return null;
    out.q = q;
    if (typeof o.n === "number" && Number.isInteger(o.n) && o.n >= 0 && o.n <= 999) out.n = o.n;
  }
  if (o.k === "day") {
    // the device's own dates: today within a day of ours (time zones), the first day before it and not too long ago
    if (!isDay(o.f) || !isDay(o.y)) return null;
    if (Math.abs(daysBetween(today, o.y)) > 1) return null;
    const age = daysBetween(o.f, o.y);
    if (age < 0 || age > FIRST_KEPT) return null;
    out.f = o.f;
    out.y = o.y;
  }
  return out;
}

function readError(e: unknown): ErrorIn | null {
  if (!e || typeof e !== "object") return null;
  const o = e as Record<string, unknown>;
  if (!has(ERROR_KINDS, o.k) || typeof o.m !== "string" || !o.m.trim()) return null;
  const s = typeof o.s === "string" ? o.s : "";
  if (ignorable(o.m, s)) return null;
  // cut again and fingerprint here: what a browser says about itself is not trusted
  const m = scrub(o.m, 300);
  const stack = scrub(s, 1500, true);
  const out: ErrorIn = { k: o.k, fp: fingerprint(o.k, m, stack), m };
  if (stack) out.s = stack;
  const p = str(o.p, PAGE);
  if (p) out.p = p;
  if (has(WORLD_IDS, o.w)) out.w = o.w;
  const v = str(o.v, RELEASE);
  if (v) out.v = v;
  const g = str(o.g, /^[A-Za-z0-9_]{1,32}$/);
  if (g) out.g = g;
  return out;
}

/**
 * The endpoint's check of one batch: robots and anything malformed are dropped, the rest is kept
 * within limits. Null when nothing is left to store.
 */
export function readBatch(raw: string, ua: string, now = new Date()): Batch | null {
  if (!raw || raw.length > MAX_BODY || isBot(ua)) return null;
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!body || typeof body !== "object") return null;
  const o = body as Record<string, unknown>;
  const today = now.toISOString().slice(0, 10);
  const visit = typeof o.visit === "string" && UUID.test(o.visit) ? o.visit.toLowerCase() : undefined;
  // events belong to a visit; errors need none (a device that does not count still reports them)
  const events = visit && Array.isArray(o.events) ? o.events.slice(0, MAX_EVENTS).map((e) => readEvent(e, today)).filter((e): e is EventIn => !!e) : [];
  const errors = Array.isArray(o.errors) ? o.errors.slice(0, MAX_ERRORS).map(readError).filter((e): e is ErrorIn => !!e) : [];
  if (!events.length && !errors.length) return null;
  return {
    ...(visit && events.length ? { visit } : {}),
    ...(has(DEVICES, o.dv) ? { dv: o.dv } : {}),
    browser: browserOf(ua),
    events,
    errors,
  };
}
