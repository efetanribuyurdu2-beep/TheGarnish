/** The site's own address for absolute links (og:image, recipe data, sitemap): Vercel names the production host. */
export function siteUrl(): string {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  return host ? `https://${host}` : "http://localhost:3100";
}
