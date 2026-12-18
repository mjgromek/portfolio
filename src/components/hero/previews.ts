import type { FeaturedSlug } from "@/content/profile";

/**
 * Row-preview screenshots for the git-log card. Only captures visuals has delivered AND Michał has
 * approved go here (public/projects/<slug>/…). Until then a row has `null` and the preview shows a
 * labelled placeholder in dev/preview builds (nothing in production), never a fake UI.
 * Alt text and captures must never name the company behind Hardware Hub (Michał's rule).
 */
export type RowPreviewImage = { src: string; alt: string; width: number; height: number };

/** Alt text matches the case studies / Selected Work where they use the same capture. */
export const rowPreviews: Record<FeaturedSlug, RowPreviewImage | null> = {
  meterflow: {
    src: "/projects/meterflow/dashboard.webp",
    alt: "MeterFlow dashboard: consumption per quarter hour for one simulated meter, with missing and rejected readings marked, and a data-quality table",
    width: 2880,
    height: 1800,
  },
  "hardware-hub": {
    src: "/projects/hardware-hub/inventory.webp",
    alt: "Hardware Hub inventory: a searchable hardware list with status filters, each item marked Available, Rented, In Repair or In Review",
    width: 2880,
    height: 1800,
  },
  autostyler: {
    src: "/projects/autostyler/mechanical-dashboard.webp",
    alt: "TA dashboard, Mechanical view",
    width: 1177,
    height: 884,
  },
  easydev: {
    src: "/projects/easydev/hook-tests-poster.webp",
    alt: "Terminal output of the EasyDev hook test suite: 28 cases, each marked PASS, ending with '28 passed, 0 failed'. REFUSED and FAIL rows are the cases the hooks are meant to refuse or fail on.",
    width: 2400,
    height: 1620,
  },
  "ile-zostaje": {
    src: "/projects/ile-zostaje/en.webp",
    alt: "Ile zostaje calculator in English with a gross amount entered and the breakdown shown",
    width: 2880,
    height: 2192,
  },
};
