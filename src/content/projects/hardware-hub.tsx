import type { Study, StudyImage } from "@/components/case-study/types";
import { HardwareHubDiagram } from "@/components/diagrams/hardware-hub-diagram";

/**
 * Hardware Hub case-study extras. Text facts live in profile.ts (`projects["hardware-hub"]`).
 * The company is never named on the site, in alt text or in captions.
 * Captures are approved by Michał. Alt text describes only what the frame shows; visible counts and numbers are
 * not turned into copy.
 */
const dir = "/projects/hardware-hub";

const inventory: StudyImage = {
  src: `${dir}/inventory.webp`,
  alt: "Hardware Hub inventory table in dark theme: items with brand, purchase date and colour-coded status badges (Available, Rented, In Repair, In Review), a filter bar and status filter chips.",
  width: 2880,
  height: 1800,
};

export const study: Study = {
  diagram: <HardwareHubDiagram />,
  media: {
    hero: inventory,
    gallery: [
      {
        src: `${dir}/search.webp`,
        alt: "Search bar with the query 'laptop under repair' and a notice that AI search is unavailable, so keyword results are shown, with a matching item in the In Repair status.",
        width: 2880,
        height: 640,
      },
      {
        src: `${dir}/rented.webp`,
        alt: "Inventory right after a rental: MacBook Air M2 now shows Rented with a Return button, a toast reads 'MacBook Air M2 is yours', and the sidebar shows a rental count badge.",
        width: 2880,
        height: 1800,
      },
      {
        src: `${dir}/my-rentals.webp`,
        alt: "My rentals view listing MacBook Air M2 with a Return button.",
        width: 2880,
        height: 700,
      },
      {
        src: `${dir}/return-dialog.webp`,
        alt: "Return dialog over the My rentals view with 'All good' and 'Report a problem' options and Cancel and Return it buttons.",
        width: 2880,
        height: 1800,
      },
      {
        src: `${dir}/needs-review.webp`,
        alt: "Needs review queue listing flagged items Logitech MX Master 3 and Unknown Device, both In Review.",
        width: 2880,
        height: 800,
      },
    ],
  },
};
