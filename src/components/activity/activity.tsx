/**
 * Activity: Day 1 STUB by the lead. Owner: ripple-grid (PLAN.md §4.2, §5.4).
 * To build: the GitHub contribution ripple grid, total, legend, season label, "Click any square."
 */

import { Section } from "@/components/ui/section";
import { profile } from "@/content/profile";

export function Activity() {
  return (
    <Section id="activity" index={2} label="Activity" heading="GitHub activity">
      <div
        data-reveal
        className="flex min-h-40 flex-col items-start justify-center gap-3 rounded-card border border-dashed border-hairline p-6 sm:p-8"
      >
        <p className="label-mono">Placeholder · contribution grid in progress</p>
        <a
          href={profile.github.text}
          className="text-fg underline decoration-hairline underline-offset-4 hover:decoration-fg"
        >
          github.com/mjgromek
        </a>
      </div>
    </Section>
  );
}
