import type { ProjectSlug } from "@/content/profile";

import type { Study } from "./types";

/**
 * PLUG-IN POINT for per-project content (no edit to the template needed):
 *
 *   1. Create `src/content/projects/<slug>.tsx` (slug: meterflow | hardware-hub | autostyler | easydev).
 *   2. Export `export const study: Study = { diagram, sections?, after?, media? }`
 *      (type in `components/case-study/types.ts`).
 *   3. Build the diagram from `components/case-study/diagram-kit.tsx` (Node, Edge, Label)
 *      inside `<DiagramFigure>` (`diagram-figure.tsx`): it draws on enter with DrawSVG and fades under reduced motion.
 *
 * A missing file is fine: the page then shows the facts from `profile.ts` and labelled placeholders.
 * Facts never come from these files: text comes from `projects[slug]`; diagram labels may only reuse facts.
 */
export async function loadStudy(slug: ProjectSlug): Promise<Study> {
  try {
    const mod = (await import(`@/content/projects/${slug}`)) as { study?: Study };
    return mod.study ?? {};
  } catch {
    return {};
  }
}
