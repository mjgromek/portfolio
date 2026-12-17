import type { ProjectSlug } from "@/content/profile";

/**
 * Typed analytics events (PLAN.md §6, Day 3). Never include message content or personal data.
 * Vercel Web Analytics custom events need a Pro plan; on Hobby these go to Umami (decided Day 3).
 * Until then, track() is a no-op that logs in development.
 */
export type AnalyticsEvents = {
  cv_download: { from: "nav" | "palette" | "contact" };
  email_copied: { from: "hero" | "contact" | "palette" };
  cal_opened: undefined;
  contact_sent: undefined;
  /** Fired once on a successful send, with the slider stop (PLAN.md §4.5). */
  contact_intent: { intent: ContactIntent };
  case_study_75: { slug: ProjectSlug };
};

export type AnalyticsEventName = keyof AnalyticsEvents;

/** The contact intent slider's stops, in order (PLAN.md §4.5). */
export const CONTACT_INTENTS = ["hi", "internship", "full-time", "freelance"] as const;
export type ContactIntent = (typeof CONTACT_INTENTS)[number];

export function track<E extends AnalyticsEventName>(
  event: E,
  ...props: AnalyticsEvents[E] extends undefined ? [] : [AnalyticsEvents[E]]
): void {
  if (process.env.NODE_ENV === "development") {
    console.debug("[track]", event, ...props);
  }
}
