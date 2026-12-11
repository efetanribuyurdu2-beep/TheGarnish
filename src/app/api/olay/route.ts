import { readBatch } from "@/lib/metrics";
import { store } from "@/lib/metricsStore";

/**
 * Visits and errors on their way to the database (src/lib/count.ts → here → log_site()). What a page
 * sends is checked again here (readBatch: robots dropped, fields cut to what may be kept) and once more
 * in the database. The browser's user agent gives a family ("safari") and is not kept; the address is
 * not read at all. Always 204, so a visitor never sees an error.
 */
export const dynamic = "force-dynamic";

const done = () => new Response(null, { status: 204 });

// a visit sends a batch every few seconds at most; more than this a minute is a script
const recent = new Map<string, { n: number; t: number }>();
function tooMany(visit: string | undefined, now: number) {
  if (!visit) return false;
  if (recent.size > 5000) for (const [k, v] of recent) if (now - v.t > 60_000) recent.delete(k);
  const r = recent.get(visit);
  if (!r || now - r.t > 60_000) {
    recent.set(visit, { n: 1, t: now });
    return false;
  }
  r.n++;
  return r.n > 30;
}

export async function POST(req: Request) {
  const raw = await req.text().catch(() => "");
  const batch = readBatch(raw, req.headers.get("user-agent") ?? "");
  if (!batch || tooMany(batch.visit, Date.now())) return done();
  await store(batch);
  return done();
}
