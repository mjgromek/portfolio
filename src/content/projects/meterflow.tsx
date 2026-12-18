import type { Study } from "@/components/case-study/types";
import { MeterflowDiagram } from "@/components/diagrams/meterflow-diagram";

/**
 * MeterFlow case-study extras. Text facts live in profile.ts (`projects.meterflow`).
 * Captures: the React dashboard needs the .NET 11 SDK; add `media` here once visuals delivers an approved capture.
 */
export const study: Study = {
  diagram: <MeterflowDiagram />,
  media: {
    // Approved by Michał. Meters shown are simulated (fake EANs); numbers in the image are never turned into copy.
    hero: {
      src: "/projects/meterflow/dashboard.webp",
      alt: "MeterFlow dashboard: consumption per quarter hour for one simulated meter, with missing and rejected readings marked, and a data-quality table",
      width: 2880,
      height: 1800,
    },
  },
};
