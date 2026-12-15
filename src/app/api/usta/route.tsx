import { renderMasterCard } from "@/lib/masterCard";
import { WORLD_IDS } from "@/lib/prefsCookie";
import type { PaletteId, WorldId } from "@/core/types";

/**
 * GET /api/usta?w=<world>[.<palette>]&l=tr|en&ad=<name>&d=<YYYY-MM-DD> → the Usta card (PNG,
 * 1080×1350) for finishing the Mastery Path (src/lib/masterCard.tsx). Nothing is stored.
 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const [w, p] = (q.get("w") ?? "maison").split(".");
  const world = (WORLD_IDS as readonly string[]).includes(w) ? (w as WorldId) : "maison";
  const palette: PaletteId = p === "midnight" || p === "bordeaux" ? p : "noir";
  const lang = q.get("l") === "en" ? "en" : "tr";
  return renderMasterCard({ world, palette, lang, name: q.get("ad") ?? "", day: q.get("d") ?? "" });
}
