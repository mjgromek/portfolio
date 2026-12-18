import type { MetadataRoute } from "next";

import { absolute } from "@/components/footer/site-url";
import { projectOrder } from "@/content/profile";

// No lastModified: it would need a date at build, and an absent one is valid.
export default function sitemap(): MetadataRoute.Sitemap {
  return [absolute("/"), ...projectOrder.map((slug) => absolute(`/work/${slug}`))].map((url) => ({ url }));
}
