"use client";

/**
 * The two-tone headline and its resolve (PLAN.md §4.1). Owner: hero-motion.
 *
 * The text is in the server HTML (it's the LCP element) and is laid out in Geist from the first
 * paint; nothing here ever changes its layout (CLS 0):
 * - Each character is an inline span. Before JS it's dimmed but readable (data-resolve="pending").
 * - On hydration a front sweeps left to right: just ahead of it, characters swap to a mono glyph
 *   in Iris (an absolutely positioned ::after over a transparent real glyph); behind it they land
 *   in their final colour (line 1 white, line 2 muted). ≤ dur.signature.
 * - Reduced motion: no glyphs, the dim text fades to its final colour.
 * - No JS: a <noscript> style shows the final colours. Slow JS: a CSS fallback finishes the
 *   colours after 3 s and the resolve is skipped, so the text never stays dim or flashes back.
 * Screen readers get the plain sentence (aria-label); the split spans are aria-hidden.
 */

import { useRef } from "react";

import { afterIntro } from "@/components/preloader/intro-gate";
import { gsap, motionQueries, useGSAP } from "@/lib/motion/gsap";
import { dur, gsapEase } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

import styles from "./hero.module.css";

/** Characters scrambling at once just ahead of the front. */
const WINDOW = 6;
/** How often a scrambling character changes glyph (s). */
const GLYPH_STEP = 0.045;
/** Past this point after navigation start, the CSS fallback has (nearly) shown the text: skip. */
const LATE_MS = 2800;
/** The intro's curtain lifts from the bottom; the headline is uncovered about this far in (s). */
const INTRO_UNCOVER_S = 0.18;
const GLYPHS = "abcdefghijklmnopqrstuvwxyz0123456789<>/_+=*";

let resolvedThisLoad = false;

function Line({ text, tone }: { text: string; tone: "primary" | "secondary" }) {
  const words = text.split(" ");
  return (
    <span className={cn("block", tone === "primary" ? styles.toneFg : styles.toneMuted)}>
      {words.map((word, w) => (
        <span key={w}>
          <span className="whitespace-nowrap">
            {Array.from(word).map((ch, c) => (
              <span key={c} data-c>
                {ch}
              </span>
            ))}
          </span>
          {w < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

export function HeroHeadline({ line1, line2, className }: { line1: string; line2?: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const h1 = ref.current;
      if (!h1) return;
      const chars = gsap.utils.toArray<HTMLElement>("[data-c]", h1);
      const clearChars = () => {
        for (const el of chars) {
          el.removeAttribute("data-g");
          el.removeAttribute("data-done");
        }
      };
      const finish = () => {
        resolvedThisLoad = true;
        h1.dataset.resolve = "done";
        clearChars();
      };
      // Once per page load: a completed resolve never replays (<Activity> hide → show, remounts),
      // and a late hydration skips it rather than dimming text the CSS fallback already showed.
      if (resolvedThisLoad || performance.now() > LATE_MS) {
        finish();
        return;
      }

      const mm = gsap.matchMedia();
      let cancelWait = () => {};

      mm.add(motionQueries, (ctx) => {
        const { reduce } = ctx.conditions as Record<keyof typeof motionQueries, boolean>;
        cancelWait = afterIntro((waited) => {
          if (reduce) {
            // CSS transitions the colour under reduced motion.
            finish();
            return;
          }
          h1.dataset.resolve = "running";
          const state = { front: 0 };
          let lastGlyphAt = -1;
          const tween = gsap.to(state, {
            front: chars.length + WINDOW,
            duration: dur.signature,
            ease: gsapEase.out,
            // After the intro, start once the lifting curtain has uncovered the headline.
            delay: waited ? INTRO_UNCOVER_S : 0,
            onUpdate() {
              const t = tween.time();
              const reroll = t - lastGlyphAt >= GLYPH_STEP;
              if (reroll) lastGlyphAt = t;
              const front = state.front;
              chars.forEach((el, i) => {
                if (i < front - WINDOW) {
                  if (!el.hasAttribute("data-done")) {
                    el.setAttribute("data-done", "");
                    el.removeAttribute("data-g");
                  }
                } else if (i < front) {
                  if (reroll || !el.hasAttribute("data-g")) {
                    el.setAttribute("data-g", GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
                  }
                }
              });
            },
            onComplete: finish,
          });
        });
        return () => cancelWait();
      });
      // Interrupted before completing (StrictMode's double effect, <Activity> hiding mid-resolve):
      // go back to pending so the next run starts cleanly from the dim state.
      return () => {
        if (h1.dataset.resolve === "running") {
          h1.dataset.resolve = "pending";
          clearChars();
        }
      };
    },
    { scope: ref },
  );

  const label = line2 ? `${line1} ${line2}` : line1;
  return (
    <>
      <h1
        ref={ref}
        id="hero-heading"
        aria-label={label}
        data-resolve="pending"
        className={cn(styles.headline, className)}
      >
        <span aria-hidden>
          <Line text={line1} tone="primary" />
          {line2 ? <Line text={line2} tone="secondary" /> : null}
        </span>
      </h1>
      <noscript>
        <style>{`#hero-heading[data-resolve] [data-c]{color:var(--final);animation:none}`}</style>
      </noscript>
    </>
  );
}
