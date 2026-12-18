import type { FeaturedSlug } from "@/content/profile";

/**
 * Row-preview screenshots for the git-log card. Only captures visuals has delivered AND Michał has
 * approved go here (public/projects/<slug>/…). Until then a row has `null` and the preview shows a
 * labelled placeholder in dev/preview builds (nothing in production), never a fake UI.
 * Alt text and captures must never name the company behind Hardware Hub (Michał's rule).
 */
export const rowPreviews: Record<FeaturedSlug, { src: string; alt: string } | null> = {
  meterflow: null,
  "hardware-hub": null,
  autostyler: null,
  easydev: null,
  "ile-zostaje": null,
};
