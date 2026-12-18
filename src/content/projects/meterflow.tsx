import type { Study } from "@/components/case-study/types";
import { MeterflowDiagram } from "@/components/diagrams/meterflow-diagram";

/**
 * MeterFlow case-study extras. Text facts live in profile.ts (`projects.meterflow`).
 * Captures: the React dashboard needs the .NET 11 SDK; add `media` here once visuals delivers an approved capture.
 */
export const study: Study = {
  diagram: <MeterflowDiagram />,
};
