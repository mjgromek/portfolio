import type { ProjectSlug } from "@/content/profile";

/**
 * Typed analytics events (PLAN.md §6, Day 3). Never include conversation content or personal data.
 * Vercel Web Analytics custom events need a Pro plan; on Hobby these go to Umami (decided Day 3).
 * Until then, track() is a no-op that logs in development.
 */
export type AnalyticsEvents = {
  cv_download: { from: "nav" | "palette" | "contact" };
  email_copied: { from: "hero" | "contact" | "palette" | "chat" };
  chat_opened: { from: "hero" | "bubble" | "palette" };
  chat_message: { depth: "brief" | "standard" | "deep" };
  cal_opened: undefined;
  contact_sent: undefined;
  case_study_75: { slug: ProjectSlug };
};

export type AnalyticsEventName = keyof AnalyticsEvents;

export function track<E extends AnalyticsEventName>(
  event: E,
  ...props: AnalyticsEvents[E] extends undefined ? [] : [AnalyticsEvents[E]]
): void {
  if (process.env.NODE_ENV === "development") {
    console.debug("[track]", event, ...props);
  }
}
