import type { Study } from "@/components/case-study/types";
import { AutoStylerDiagram } from "@/components/diagrams/autostyler-diagram";

/**
 * AutoStyler++ case-study extras. Text facts live in profile.ts (`projects.autostyler`).
 * Media is added only after Michał approves the visuals contact sheet; never turn numbers seen in screenshots into copy.
 */
export const study: Study = {
  diagram: <AutoStylerDiagram />,
  media: {
    hero: {
      src: "/projects/autostyler/mechanical-dashboard.webp",
      alt: "TA dashboard, Mechanical view",
      width: 1177,
      height: 884,
    },
    gallery: [
      { src: "/projects/autostyler/semantic-dashboard.webp", alt: "TA dashboard, AI Semantic view", width: 1204, height: 862 },
      {
        src: "/projects/autostyler/gating-flow.webp",
        alt: "Gating flow diagram: static style on every submission, AI style only after compile and 80% static",
        width: 2400,
        height: 787,
      },
      { src: "/projects/autostyler/codegrade-rubric-tree.webp", alt: "CodeGrade autotest block tree with rubric categories", width: 1021, height: 947 },
    ],
  },
};
