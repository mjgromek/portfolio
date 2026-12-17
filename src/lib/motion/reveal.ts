"use client";

import { gsap, motionQueries, ScrollTrigger, useGSAP } from "./gsap";
import { dur, gsapEase, reveal, staggerFor } from "./tokens";

export type RevealOptions = {
  /** Selector (scoped to `scope`) for the elements to reveal. Default: "[data-reveal]", else the scope itself. */
  targets?: string;
  /** ScrollTrigger start. Default "top 85%". */
  start?: string;
  /** Per-item stagger in seconds. Default: staggerFor(count) (≤ 40 ms, total ≤ 400 ms). */
  stagger?: number;
};

/**
 * Reveal-once on scroll: y ≤ 16 px + opacity, staggered, played once (never on scroll back up).
 * - Content is never hidden by CSS: without JS everything is simply visible.
 * - Anything already in the viewport when this runs is left alone, so above-the-fold content
 *   never flashes from hidden to visible after hydration.
 * - Reduced motion: opacity only, no movement.
 * Cleanup (tweens, ScrollTriggers, matchMedia) is automatic via useGSAP's context.
 */
export function useRevealOnce(
  scope: React.RefObject<HTMLElement | null>,
  { targets, start = "top 85%", stagger: staggerOverride }: RevealOptions = {},
): void {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;

      const found = gsap.utils.toArray<HTMLElement>(targets ?? "[data-reveal]", root);
      const items = (found.length ? found : [root]).filter((el) => !ScrollTrigger.isInViewport(el, 0.01));
      if (!items.length) return;

      const mm = gsap.matchMedia();
      mm.add(motionQueries, (ctx) => {
        const { reduce } = ctx.conditions as Record<keyof typeof motionQueries, boolean>;
        gsap.from(items, {
          opacity: 0,
          y: reduce ? 0 : reveal.distance,
          duration: reduce ? dur.base : dur.panel,
          ease: gsapEase.out,
          stagger: staggerOverride ?? staggerFor(items.length),
          clearProps: "opacity,transform",
          scrollTrigger: { trigger: root, start, once: true },
        });
      });
    },
    { scope },
  );
}
