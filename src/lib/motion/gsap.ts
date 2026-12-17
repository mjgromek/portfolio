"use client";

/**
 * GSAP setup: registers every plugin we use exactly once and defines our named eases.
 * Import gsap and plugins from HERE, never straight from "gsap/*", so registration always runs:
 *
 *   import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
 *
 * All plugins are free and ship in the public `gsap` package (3.13+).
 * Only import this module from client components; GSAP must not run during SSR.
 */

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

import { ease, gsapEase, type EaseName } from "./tokens";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin, DrawSVGPlugin, Flip, CustomEase);

for (const name of Object.keys(ease) as EaseName[]) {
  const [x1, y1, x2, y2] = ease[name];
  CustomEase.create(gsapEase[name], `M0,0 C${x1},${y1} ${x2},${y2} 1,1`);
}

gsap.defaults({ ease: gsapEase.out, duration: 0.24 });

/** Media-query conditions for gsap.matchMedia(): branch every non-trivial animation on these. */
export const motionQueries = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
} as const;

export { CustomEase, DrawSVGPlugin, Flip, gsap, ScrambleTextPlugin, ScrollTrigger, SplitText, useGSAP };
