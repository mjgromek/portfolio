import type { ReactNode } from "react";

import type { CaseSection } from "@/content/profile";

export type StudyImage = { src: string; alt: string; width: number; height: number };

export type StudyVideo = {
  sources: { src: string; type: string }[];
  poster: string;
  width: number;
  height: number;
  /** Accessible description of what the clip shows. */
  label: string;
  caption?: string;
};

/**
 * Per-project extras for a case study. A project's file `src/content/projects/<slug>.tsx`
 * exports `study: Study`. Everything is optional: the template renders the facts from
 * `projects[slug]` in `src/content/profile.ts` on its own.
 */
export type Study = {
  /** The one animated architecture diagram (an SVG inside <DiagramFigure>). Shown in the Architecture section. */
  diagram?: ReactNode;
  /** Replaces the default rendering of a section (it is then always visible). Facts still come from profile.ts. */
  sections?: Partial<Record<CaseSection, ReactNode>>;
  /** Appended after a section's default content. */
  after?: Partial<Record<CaseSection, ReactNode>>;
  media?: {
    /** Full-bleed hero capture (prioritised) and the same capture as the bento card image. */
    hero?: StudyImage;
    /** Optional different crop for the bento card; defaults to `hero`. */
    card?: StudyImage;
    gallery?: StudyImage[];
    videos?: StudyVideo[];
  };
};
