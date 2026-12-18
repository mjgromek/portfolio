"use client";

/**
 * Wrapper for an architecture diagram: responsive SVG, horizontal scroll on narrow screens
 * (text stays legible), and the draw-on-enter animation (GSAP DrawSVG + ScrollTrigger, once).
 * Reduced motion: a single opacity fade. Content is never hidden before JS runs.
 *
 *   <DiagramFigure title="…" caption="…" viewBox="0 0 960 380">…Node/Edge/Label…</DiagramFigure>
 */

import { useRef } from "react";

import { gsap, motionQueries, useGSAP } from "@/lib/motion/gsap";
import { dur, gsapEase } from "@/lib/motion/tokens";

export function DiagramFigure({
  title,
  caption,
  viewBox,
  minWidth = 760,
  children,
}: {
  /** Accessible name for the SVG (what it shows, in one sentence). */
  title: string;
  caption?: string;
  viewBox: string;
  /** Below this width (px) the diagram scrolls horizontally instead of shrinking. */
  minWidth?: number;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  const [, , vw, vh] = viewBox.split(" ").map(Number);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const svg = el.querySelector("svg");
      if (!svg) return;
      const nodes = gsap.utils.toArray<SVGElement>("[data-node]", svg);
      const draws = gsap.utils.toArray<SVGPathElement>("[data-draw]", svg);
      const tips = gsap.utils.toArray<SVGElement>("[data-tip]", svg);
      const mm = gsap.matchMedia();

      mm.add(motionQueries, (ctx) => {
        const { reduce } = ctx.conditions as Record<keyof typeof motionQueries, boolean>;
        if (reduce) {
          gsap.from(svg, {
            opacity: 0,
            duration: dur.base,
            scrollTrigger: { trigger: el, start: "top 80%", once: true },
          });
          return;
        }
        // DrawSVG would erase a dashed stroke, so dashed edges fade instead of drawing.
        const solid = draws.filter((p) => !p.hasAttribute("data-draw-dashed"));
        const all = [...nodes, ...draws];
        const step = Math.min(0.07, 0.7 / Math.max(all.length - 1, 1));
        const tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: "top 75%", once: true },
        });
        tl.fromTo(
          all,
          { opacity: 0 },
          { opacity: 1, duration: dur.base, stagger: step, ease: gsapEase.out },
          0,
        );
        tl.from(nodes, { y: 6, duration: dur.base, stagger: step, ease: gsapEase.out }, 0);
        solid.forEach((p) => {
          const at = step * all.indexOf(p);
          tl.fromTo(p, { drawSVG: "0%" }, { drawSVG: "100%", duration: dur.panel, ease: gsapEase.inOut }, at);
        });
        tips.forEach((t, i) => {
          const owner = draws[i];
          const at = step * all.indexOf(owner) + (owner?.hasAttribute("data-draw-dashed") ? 0 : dur.panel * 0.8);
          tl.fromTo(t, { opacity: 0 }, { opacity: 1, duration: dur.fast }, at);
        });
      });
    },
    { scope: root },
  );

  return (
    <figure ref={root} className="my-10 rounded-card border border-hairline bg-surface-1 p-4 sm:p-6">
      <div
        className="overflow-x-auto overscroll-x-contain"
        tabIndex={0}
        role="group"
        aria-label="Architecture diagram (scrollable)"
      >
        <svg
          viewBox={viewBox}
          role="img"
          aria-label={title}
          className="block h-auto w-full"
          style={{ minWidth, aspectRatio: `${vw} / ${vh}` }}
        >
          {children}
        </svg>
      </div>
      {caption ? <figcaption className="mt-4 font-mono text-xs text-fg-faint">{caption}</figcaption> : null}
    </figure>
  );
}
