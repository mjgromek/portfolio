import type { Study } from "@/components/case-study/types";
import { HardwareHubDiagram } from "@/components/diagrams/hardware-hub-diagram";

/**
 * Hardware Hub case-study extras. Text facts live in profile.ts (`projects["hardware-hub"]`).
 * The company is never named on the site; the live demo is linked with a generic label.
 * Add `media` here once visuals delivers an approved capture.
 */
export const study: Study = {
  diagram: <HardwareHubDiagram />,
};
