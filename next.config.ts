import type { NextConfig } from "next";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

// every world's own rules (src/core/worlds/<id>/world.css), hashed: the theme files' addresses carry it
// (themeVersion() in src/lib/themeVersion.ts), so a changed rule reaches browsers that cached the old file
const worldCss = createHash("sha1");
for (const id of readdirSync("src/core/worlds", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort())
  worldCss.update(readFileSync(`src/core/worlds/${id}/world.css`));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // the share card puts the drink in its room on the server, from the same pictures the pages show
  outputFileTracingIncludes: Object.fromEntries(["/api/card", "/api/menu", "/api/usta"].map((r) => [r, ["./public/3b/2/d/*.webp", "./public/3b/2/l/*.webp", "./public/3b/2/p/*.webp", "./public/3b/2/r/*-p.webp", "./public/3b/2/r/*-d.webp", "./public/fonts/*.ttf"]])),
  async headers() {
    // the folder carries a version: a new picture is a new address
    return [{ source: "/3b/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
  // the games went in 0.7: an old link to them lands on the drink fortune, the play that stayed
  async redirects() {
    return [
      { source: "/games", destination: "/fal", permanent: true },
      // the passport became the Mastery Path (1.5); it is kept whole at the end of it (#pasaport)
      { source: "/passport", destination: "/ustalik", permanent: true },
    ];
  },
  env: {
    // which build an error came from (src/lib/count.ts, src/instrumentation.ts): the commit on Vercel
    GARNISH_RELEASE: (process.env.VERCEL_GIT_COMMIT_SHA || "dev").slice(0, 7),
    GARNISH_WORLD_CSS: worldCss.digest("hex").slice(0, 10),
  },
};

export default nextConfig;
