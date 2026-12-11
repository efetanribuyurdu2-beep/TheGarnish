import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";

/** Everything may be read (the drink cards under /api/card are the recipes' images); the printed-menu PDF is made for one visitor. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/menu"] }, sitemap: `${siteUrl()}/sitemap.xml` };
}
