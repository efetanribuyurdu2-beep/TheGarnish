import { renderCard, type CardFormat } from "@/lib/card";
import { renderNewYearCard } from "@/lib/newyearCard";
import { readShare } from "@/lib/share";

/**
 * GET /api/card?c=<share code>&f=wide|tall → the world-styled recipe card as PNG.
 * With &ny=<sender's name> (or &ny=1), the New Year card instead (src/lib/newyearCard.tsx).
 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const shared = readShare(q.get("c") ?? "");
  if (!shared) return new Response("Unknown recipe", { status: 404 });
  const format: CardFormat = q.get("f") === "tall" ? "tall" : "wide";
  const ny = q.get("ny");
  if (ny !== null) return renderNewYearCard(shared, format, ny === "1" ? "" : ny);
  return renderCard(shared, format);
}
