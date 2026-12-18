import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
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
