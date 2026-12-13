import { themeFile } from "@/lib/themeFile";
import { WORLD_IDS } from "@/lib/prefsCookie";
import type { WorldId } from "@/core/types";

/**
 * The worlds' motifs (SVG data URIs as CSS variables) and their own rules (src/core/worlds/<id>/world.css)
 * as static, cacheable stylesheets:
 * /theme/<world>.css for the world a page is in, /theme/all.css for the pages that show every
 * world. Inlined in the layout they were 135 KB sent twice on every page (HTML and RSC payload)
 * and never cached. The address carries a hash of the content (`?v=`, themeVersion()).
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [...WORLD_IDS, "all"].map((id) => ({ file: `${id}.css` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const id = file.replace(/\.css$/, "");
  const css = id === "all" ? themeFile() : themeFile([id as WorldId]);
  return new Response(css, {
    headers: { "Content-Type": "text/css; charset=utf-8", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
