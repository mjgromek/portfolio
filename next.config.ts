import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // CSS arrives inside the HTML instead of as 6 render-blocking stylesheets: on the CI mobile
    // profile (562 ms request latency) those round trips put first paint and LCP at ~2.05 s.
    // Tailwind keeps it small (~18 KB gz), and the audience is mostly first-time visitors.
    inlineCss: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Captured once when the config loads (build time on Vercel), so render never calls new Date().
  // The footer's "last deployed" stamp reads it as a plain string; in dev it's the server start time.
  env: {
    BUILD_TIME: new Date().toISOString(),
  },
  // /progress reads progress/*.json at request time; make sure the files ship with the function.
  outputFileTracingIncludes: {
    "/progress": ["./progress/*.json"],
  },
};

export default nextConfig;
