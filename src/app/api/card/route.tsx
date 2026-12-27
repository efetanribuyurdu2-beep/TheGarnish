import { renderCard, type CardFormat } from "@/lib/card";
import { renderSeasonCard } from "@/lib/seasonCard";
import { readShare } from "@/lib/share";

/**
 * GET /api/card?c=<share code>&f=wide|tall → the world-styled recipe card as PNG.
 * With &ny=<sender's name> (or &ny=1), the season's card instead (New Year's, Dry January's, Valentine's: by the drink's season) (src/lib/seasonCard.tsx).
 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const shared = readShare(q.get("c") ?? "");
  if (!shared) return new Response("Unknown recipe", { status: 404 });
  const format: CardFormat = q.get("f") === "tall" ? "tall" : "wide";
  const ny = q.get("ny");
  if (ny !== null) return renderSeasonCard(shared, format, ny === "1" ? "" : ny);
  return renderCard(shared, format);
}
