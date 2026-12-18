import type { Study } from "@/components/case-study/types";
import { AutoStylerDiagram } from "@/components/diagrams/autostyler-diagram";

/**
 * AutoStyler++ case-study extras. Text facts live in profile.ts (`projects.autostyler`).
 * Media is added only after Michał approves the visuals contact sheet; never turn numbers seen in screenshots into copy.
 */
export const study: Study = {
  diagram: <AutoStylerDiagram />,
};
