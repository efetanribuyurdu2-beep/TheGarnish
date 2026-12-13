import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // the games went in 0.7: an old link to them lands on the drink fortune, the play that stayed
  async redirects() {
    return [{ source: "/games", destination: "/fal", permanent: true }];
  },
  env: {
    // which build an error came from (src/lib/count.ts, src/instrumentation.ts): the commit on Vercel
    GARNISH_RELEASE: (process.env.VERCEL_GIT_COMMIT_SHA || "dev").slice(0, 7),
  },
};

export default nextConfig;
