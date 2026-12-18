"use client";

import type Lenis from "lenis";

import { gsap } from "@/lib/motion/gsap";
import { dur } from "@/lib/motion/tokens";

/**
 * Programmatic scrolling for the nav and ⌘K.
 * Uses Lenis when it's mounted (motion allowed), otherwise native scrolling: smooth with motion,
 * instant under prefers-reduced-motion. Moves keyboard focus to the target afterwards.
 */

let activeLenis: Lenis | undefined;

/** Called by SmoothScroll when its Lenis instance mounts/unmounts. Not for components. */
export function registerLenis(lenis: Lenis | undefined) {
  activeLenis = lenis;
}

/** Room for the floating nav above a scrolled-to section (px). Mirrors --nav-offset in CSS. */
export const NAV_OFFSET = 88;

export type ScrollToOptions = {
  /** Extra offset in px (positive = stop further above the target). Default NAV_OFFSET. */
  offset?: number;
  /** Briefly highlight the target (citation chips use this). */
  highlight?: boolean;
  /** Move focus to the target after scrolling (default true, for keyboard and screen-reader users). */
  focus?: boolean;
  /** Jump without animating. Use for keyboard-initiated navigation (⌘K): keyboard actions never animate. */
  instant?: boolean;
};

export function scrollToId(id: string, opts: ScrollToOptions = {}): void {
  const el = document.getElementById(id);
  if (!el) return;
  const { offset = NAV_OFFSET, highlight = false, focus = true, instant = false } = opts;
  const reduce = instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const after = () => {
    if (focus) {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    }
    if (highlight) {
      el.setAttribute("data-highlight", "");
      window.setTimeout(() => el.removeAttribute("data-highlight"), 1400);
    }
  };

  if (activeLenis && reduce) {
    // Lenis is mounted but this jump must be instant (keyboard): keep Lenis' internal position in sync.
    const margin = Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    activeLenis.scrollTo(el, { offset: -(offset - margin), immediate: true, force: true });
    after();
    return;
  }

  if (activeLenis) {
    // Lenis already subtracts the target's scroll-margin-top (sections set it to --nav-offset),
    // so pass only the difference; otherwise the offset is applied twice (88 px too low).
    const margin = Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    // Fixed duration: Lenis' default lerp takes seconds to cross a long page.
    activeLenis.scrollTo(el, {
      offset: -(offset - margin),
      duration: dur.signature,
      easing: gsap.parseEase("ds.inOut"),
      onComplete: after,
    });
    return;
  }

  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  if (reduce) after();
  else window.setTimeout(after, 500);
}
