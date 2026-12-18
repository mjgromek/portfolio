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
    <p className="text-fg-muted">
      <span ref={numRef} className="tabular text-fg">
        {fmt.format(total)}
      </span>{" "}
      contributions in the last year
    </p>
  );
}
