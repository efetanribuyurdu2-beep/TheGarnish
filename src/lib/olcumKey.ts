/**
 * The key to the owner's numbers (/olcum). The owner chooses it and sets it as OLCUM_KEY on the server
 * (Vercel → Settings → Environment Variables); it is never in the code. Typed once on /olcum, it leaves
 * a cookie that holds an HMAC of it (not the key), for that page only, 30 days. Server only.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export const OLCUM_COOKIE = "garnish-olcum";
export const MIN_KEY = 12;

const key = () => process.env.OLCUM_KEY ?? "";
export const keyReady = () => key().length >= MIN_KEY;
const seal = (k: string) => createHmac("sha256", k).update("garnish-olcum-v1").digest("hex");
const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** The cookie's value once the right key was typed. */
export const sealed = () => seal(key());
export const rightKey = (given: string) => keyReady() && same(seal(given), seal(key()));
export const signedIn = (cookie: string | undefined) => keyReady() && !!cookie && same(cookie, seal(key()));
