"use client";

/**
 * Section: shared CONTRACT (lead). Every home section uses it.
 *   <Section id="work" index={1} label="Work" heading="Selected work">…</Section>
 * renders <section id aria-labelledby> with the mono label "01 / WORK", an h2, and reveal-once
 * on children marked [data-reveal] (or the whole block). Need a change? Message the lead.
 */

import { useId, useRef } from "react";

import type { SectionId } from "@/content/profile";
import { useRevealOnce } from "@/lib/motion/reveal";
import { cn } from "@/lib/utils";

export type { SectionId };

export type SectionProps = {
  id: SectionId;
  /** 1-based position on the page, rendered as "01". */
  index: number;
  /** Rendered uppercase after the index: "01 / WORK". */
  label: string;
  heading?: React.ReactNode;
  headingLevel?: 2 | 3;
  /** Reveal once on scroll (default true). */
  reveal?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function Section({
  id,
  index,
  label,
  heading,
  headingLevel = 2,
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
      className={cn("container-page py-(--section-pad)", className)}
    >
      <p className="label-mono mb-4" data-reveal>
        <span className="tabular">{String(index).padStart(2, "0")}</span> / {label}
      </p>
      {heading ? (
        <H id={headingId} className="mb-10 max-w-[22ch] text-h2 text-fg sm:mb-14" data-reveal>
          {heading}
        </H>
      ) : null}
      {children}
    </section>
  );
}
