import type { MetadataRoute } from "next";

import { SITE_URL } from "@/components/footer/site-url";
import { projectOrder } from "@/content/profile";

// No lastModified: it would need a date at build, and an absent one is valid.
// <loc> must be absolute. Without NEXT_PUBLIC_SITE_URL: localhost in dev, an empty (valid) sitemap in production.
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = SITE_URL ?? (process.env.NODE_ENV === "development" ? "http://localhost:3000" : null);
  if (!origin) return [];
  return ["/", ...projectOrder.map((slug) => `/work/${slug}`)].map((path) => ({ url: `${origin}${path}` }));
}
