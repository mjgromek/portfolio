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
  // /progress reads progress/*.json at request time; make sure the files ship with the function.
  outputFileTracingIncludes: {
    "/progress": ["./progress/*.json"],
  },
};

export default nextConfig;
