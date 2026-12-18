"use client";

/**
 * Section: shared CONTRACT (lead). Every home section uses it.
 *   <Section id="work" label="Work" heading={sectionHeadings.work} dek="…">…</Section>
 * renders <section id aria-labelledby> with an h2 (a claim, not a label: copy lives in
 * CONTENT.md → profile.sectionHeadings), an optional dek under it, and reveal-once on children
 * marked [data-reveal] (or the whole block). No eyebrow and no section numbers: the heading
 * carries the section (critique 2026-12-18, F1–F3).
 * `label` names the section for assistive tech when there's no heading (e.g. Activity, whose
 * heading is its live total and renders inside the section). Need a change? Message the lead.
 */

import { useId, useRef } from "react";

import type { SectionId } from "@/content/profile";
import { useRevealOnce } from "@/lib/motion/reveal";
import { cn } from "@/lib/utils";

export type { SectionId };

export type SectionProps = {
  id: SectionId;
  /** Accessible name when the section renders its own heading (`heading` omitted). */
  label: string;
  heading?: React.ReactNode;
  /** One or two sentences that belong to the heading, set under it. */
  dek?: React.ReactNode;
  headingLevel?: 2 | 3;
  /** Smaller vertical padding for a short band (Activity). */
  compact?: boolean;
  /** Reveal once on scroll (default true). */
  reveal?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function Section({
  id,
  label,
  heading,
  dek,
  headingLevel = 2,
  compact = false,
  reveal = true,
  className,
  children,
}: SectionProps) {
  const ref = useRef<HTMLElement>(null);
  const headingId = useId();
  const H = headingLevel === 2 ? "h2" : "h3";

  useRevealOnce(reveal ? ref : { current: null });

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={heading ? headingId : undefined}
      aria-label={heading ? undefined : label}
      className={cn(
        "container-page",
        compact ? "py-[calc(var(--section-pad)*0.6)]" : "py-(--section-pad)",
        className,
      )}
    >
      {heading ? (
        <header className="mb-12 sm:mb-16" data-reveal>
          <H id={headingId} className="max-w-[24ch] text-h2 text-balance text-fg">
            {heading}
          </H>
          {dek ? <div className="mt-5 max-w-[60ch] text-lg text-pretty text-fg-muted">{dek}</div> : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}
