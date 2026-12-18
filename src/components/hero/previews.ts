import type { FeaturedSlug } from "@/content/profile";

/**
 * Row-preview screenshots for the git-log card. Only captures visuals has delivered AND Michał has
 * approved go here (public/projects/<slug>/…). Until then a row has `null` and the preview shows a
 * labelled placeholder in dev/preview builds (nothing in production), never a fake UI.
 * Alt text and captures must never name the company behind Hardware Hub (Michał's rule).
 */
export type RowPreviewImage = { src: string; alt: string; width: number; height: number };

/** Alt text is visuals' (the same captures as in the case study / Selected Work). */
export const rowPreviews: Record<FeaturedSlug, RowPreviewImage | null> = {
  meterflow: null,
  "hardware-hub": null,
  autostyler: {
    src: "/projects/autostyler/mechanical-dashboard.webp",
    alt: "TA dashboard, Mechanical view",
    width: 1177,
    height: 884,
  },
  easydev: null,
  "ile-zostaje": {
    src: "/projects/ile-zostaje/en.webp",
    alt: "Ile zostaje calculator in English with a gross amount entered and the breakdown shown",
    width: 2880,
    height: 2192,
  },
};
