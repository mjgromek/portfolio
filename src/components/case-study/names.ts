import type { ProjectSlug } from "@/content/profile";

/** Shared <ViewTransition> names: the bento card and the case-study header use the same pair. */
export const vtName = {
  media: (slug: ProjectSlug) => `work-${slug}-media`,
  title: (slug: ProjectSlug) => `work-${slug}-title`,
} as const;
