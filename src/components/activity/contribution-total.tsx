"use client";

/**
 * "1,289 contributions in the last year" with a one-time count-up when it first scrolls into view.
 * The server HTML already holds the real number; the count-up only runs if the total starts
 * off-screen (no flash of 0), and never under reduced motion. Owner: ripple-grid.
 */

import { useRef } from "react";

import { gsap, motionQueries, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { dur, gsapEase } from "@/lib/motion/tokens";

const fmt = new Intl.NumberFormat("en-GB");

export function ContributionTotal({ total }: { total: number }) {
  const numRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = numRef.current!;
      const mm = gsap.matchMedia();
      mm.add(motionQueries.motion, () => {
        // Already visible at mount (deep link to #activity): leave the number alone.
        if (ScrollTrigger.isInViewport(el)) return;
        const counter = { n: 0 };
        ScrollTrigger.create({
          trigger: el,
          start: "top 85%",
          once: true,
          onEnter: () => {
            gsap.to(counter, {
              n: total,
              duration: dur.signature,
              ease: gsapEase.out,
              onUpdate: () => {
                el.textContent = fmt.format(Math.round(counter.n));
              },
            });
          },
        });
      });
      return () => {
        mm.revert();
        el.textContent = fmt.format(total);
      };
    },
    { dependencies: [total] },
  );

  return (
    <h2 className="text-h2 text-fg-muted">
      {/* The real number reserves the slot (and is what assistive tech reads); the counter
          overlays it, so the words after it never reflow while it counts. */}
      <span className="tabular inline-grid text-fg">
        <span className="col-start-1 row-start-1 opacity-0">
          {fmt.format(total)}
        </span>
        <span ref={numRef} aria-hidden className="col-start-1 row-start-1">
          {fmt.format(total)}
        </span>
      </span>{" "}
      contributions in the last year
    </h2>
  );
}
