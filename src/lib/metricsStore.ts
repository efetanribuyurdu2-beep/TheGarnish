/**
 * Where the numbers live: two database functions in Supabase (supabase/migrations/0001_site_metrics.sql),
 * called over its REST API with fetch, so the site needs no client library. Server only.
 *
 * Accepts the names the Vercel ↔ Supabase integration writes and the ones set by hand. Until they are
 * there, counting is off: /api/olay answers 204 and keeps nothing, /olcum says what to set.
 *   SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL)
 *   SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY, …PUBLISHABLE_KEY): writes, through log_site()
 *   SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY): reads the totals, through site_stats(), for /olcum
 */
import type { Batch, ErrorIn } from "@/lib/metrics";

const URL_ = () => (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
const PUBLIC_KEY = () =>
  process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
const SECRET_KEY = () => process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || "";

export const canWrite = () => Boolean(URL_() && (PUBLIC_KEY() || SECRET_KEY()));
export const canRead = () => Boolean(URL_() && SECRET_KEY());

async function rpc(fn: string, args: unknown, key: string, timeout = 4000): Promise<Response> {
  return fetch(`${URL_()}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
    signal: AbortSignal.timeout(timeout),
  });
}

/** Store a checked batch (src/lib/metrics.ts readBatch). Never throws: counting must not break a page. */
export async function store(b: Batch | { errors: ErrorIn[]; browser?: string; events?: [] }): Promise<boolean> {
  if (!canWrite()) return false;
  try {
    const r = await rpc("log_site", { p: b }, PUBLIC_KEY() || SECRET_KEY());
    return r.ok;
  } catch {
    return false;
  }
}

export type SiteStats = {
  days: number;
  since: string;
  first: string | null;
  visits: number;
  prev: { visits: number; people: number; views: number };
  people: number;
  views: number;
  drinkViews: number;
  viewers: number;
  daily: { day: string; visits: number; people: number; views: number }[];
  retention: { d1: Ret; d7: Ret; d30: Ret; cohorts: { week: string; size: number; d1: Ret | null; d7: Ret | null; d30: Ret | null }[] };
  worlds: { world: string; visits: number; travels: number }[];
  pages: { page: string; views: number }[];
  drinks: { id: string; views: number; makes: number; favs: number; shares: number }[];
  searches: { q: string; times: number; results: number }[];
  missed: { q: string; times: number }[];
  searchTotal: number;
  devices: { device: string; visits: number }[];
  langs: { lang: string; visits: number }[];
  browsers: { browser: string; visits: number }[];
  refs: { ref: string; visits: number }[];
  app: number;
  zero: number;
  actions: { kind: string; n: number; visits: number }[];
  shares: { channel: string; n: number }[];
  errors: { fp: string; kind: string; message: string; stack: string | null; page: string | null; world: string | null; browser: string | null; release: string | null; digest: string | null; count: number; days: number; last: string }[];
  errorTotal: number;
};
export type Ret = { back: number; of: number };

/** The owner's numbers for the last `days` days; null when they cannot be read (not set up, or the database refused). */
export async function readStats(days: number): Promise<SiteStats | null | "missing"> {
  if (!canRead()) return null;
  try {
    const r = await rpc("site_stats", { p_days: days }, SECRET_KEY(), 10_000);
    if (r.status === 404) return "missing"; // the function is not there yet: the migration has not run
    if (!r.ok) return null;
    return (await r.json()) as SiteStats;
  } catch {
    return null;
  }
}
