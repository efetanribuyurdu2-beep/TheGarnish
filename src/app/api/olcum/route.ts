import { MIN_KEY, OLCUM_COOKIE, rightKey, sealed } from "@/lib/olcumKey";

/**
 * /olcum's key form: the right key leaves a cookie for that page (HMAC of the key, HttpOnly,
 * SameSite=Strict, 30 days); "out" takes it away. Ten wrong keys in ten minutes close the door
 * for ten minutes, right key or not.
 */
export const dynamic = "force-dynamic";

const wrong: number[] = [];
const WINDOW = 10 * 60_000;

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const secure = new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  const go = (q: string, cookie?: string) =>
    // a relative address: the browser stays on the host it came from (behind a proxy, req.url's host can be another)
    new Response(null, { status: 303, headers: { location: `/olcum${q}`, ...(cookie ? { "set-cookie": cookie } : {}), "cache-control": "no-store" } });
  const line = (value: string, age: number) => `${OLCUM_COOKIE}=${value}; Path=/olcum; HttpOnly; SameSite=Strict; Max-Age=${age}${secure ? "; Secure" : ""}`;

  if (form?.get("out")) return go("", line("", 0));
  const now = Date.now();
  while (wrong.length && now - wrong[0] > WINDOW) wrong.shift();
  if (wrong.length >= 10) return go("?yanlis=cok");
  const given = String(form?.get("key") ?? "");
  if (given.length < MIN_KEY || given.length > 200 || !rightKey(given)) {
    wrong.push(now);
    return go("?yanlis=1");
  }
  const days = String(form?.get("gun") ?? "");
  return go(/^(7|30|90)$/.test(days) ? `?gun=${days}` : "", line(sealed(), 30 * 86_400));
}
