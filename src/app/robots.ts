import type { MetadataRoute } from "next";

import { SITE_URL } from "@/components/footer/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/progress", "/api/"] },
    // Sitemap must be absolute; omitted until the domain is known (see site-url.ts).
    ...(SITE_URL ? { sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL } : {}),
  };
}
