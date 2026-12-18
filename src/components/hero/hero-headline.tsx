"use client";

/**
 * The two-tone headline and its resolve (PLAN.md §4.1). Owner: hero-motion.
 *
 * The text is in the server HTML (it's the LCP element) as PLAIN text, one block per line.
 * It is split into per-character spans only for the resolve, and only once the web font is in
 * (with its line breaks locked to where the plain text wrapped, see visualRows):
 * if character spans were in the HTML, a late Geist swap would move every one of them and count
 * as a huge layout shift (qa measured 0.308). Plain text only moves at line starts, which don't
 * move. After the resolve the line goes back to plain text.
 * - Before JS each line is dimmed but readable (data-resolve="pending").
 * - Resolve: a front sweeps left to right; just ahead of it characters swap to a mono glyph in
 *   Iris (an absolutely positioned ::after over a transparent real glyph, so nothing reflows);
 *   behind it they land in their final colour (line 1 white, line 2 muted). ≤ dur.signature.
 * - Reduced motion: no split, no glyphs; the dim text fades to its final colour.
 * - No JS: a <noscript> style shows the final colours. Slow JS or fonts: a CSS fallback finishes
 *   the colours after 3 s and the resolve is skipped, so the text never stays dim or flashes back.
 * Screen readers get the plain sentence (aria-label); the visible lines are aria-hidden.
 */

import { useEffect, useRef, useState } from "react";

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

function markDone(h1: HTMLElement) {
  resolvedThisLoad = true;
  h1.dataset.resolve = "done";
}

/**
 * Where the plain text of a [data-line] wraps right now, as one string per visual line. The split
 * render locks these breaks: Chrome's line breaking reacts to the absolutely positioned scramble
 * glyphs, so a word near the edge ("stay" at 1350 px) wrapped and unwrapped mid-resolve (CLS 0.31).
 */
function visualRows(el: Element): string[] {
  const node = el.firstChild;
  const text = node?.nodeType === Node.TEXT_NODE ? (node.textContent ?? "") : "";
  if (!node || !text) return [el.textContent ?? ""];
  const range = document.createRange();
  const rows: string[][] = [];
  let lastTop: number | null = null;
  let i = 0;
  for (const word of text.split(" ")) {
    range.setStart(node, i);
    range.setEnd(node, i + word.length);
    const top = Math.round(range.getBoundingClientRect().top);
    if (lastTop === null || top !== lastTop) rows.push([]);
    rows[rows.length - 1].push(word);
    lastTop = top;
    i += word.length + 1;
  }
  return rows.map((r) => r.join(" "));
}

function Line({ text, tone, rows }: { text: string; tone: "primary" | "secondary"; rows: string[] | null }) {
  const toneClass = tone === "primary" ? styles.toneFg : styles.toneMuted;
  if (!rows) {
    return (
      <span data-line className={cn("block", toneClass)}>
        {text}
      </span>
    );
  }
  // One nowrap row per measured visual line: the breaks can't move while the glyphs scramble.
  return (
    <span data-line className={cn("block", toneClass)}>
      {rows.map((row, r) => {
        const words = row.split(" ");
        return (
          <span key={r} className="block whitespace-nowrap">
            {words.map((word, w) => (
              <span key={w}>
                {Array.from(word).map((ch, c) => (
                  <span key={c} data-c>
                    {ch}
                  </span>
                ))}
                {w < words.length - 1 ? " " : null}
              </span>
            ))}
          </span>
        );
      })}
    </span>
  );
}

/** Non-null while the resolve runs (the lines are split into characters only then). */
type Run = { waited: boolean; rows: string[][] } | null;

export function HeroHeadline({ line1, line2, className }: { line1: string; line2?: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [run, setRun] = useState<Run>(null);

  // 1. Decide whether and when to resolve: after the intro, and after the web font is in.
  useEffect(() => {
    const h1 = ref.current;
    if (!h1) return;
    // Once per page load (<Activity> hide → show and remounts don't replay it); a late hydration
    // skips it rather than dimming text the CSS fallback already showed.
    if (resolvedThisLoad || performance.now() > LATE_MS) {
      markDone(h1);
      return;
    }
    let live = true;
    const cancelWait = afterIntro((waited) => {
      if (window.matchMedia(motionQueries.reduce).matches) {
        markDone(h1); // CSS fades the colour
        return;
      }
      void document.fonts.ready.then(() => {
        if (!live) return;
        if (performance.now() > LATE_MS) markDone(h1);
        else setRun({ waited, rows: Array.from(h1.querySelectorAll("[data-line]"), visualRows) });
      });
    });
    return () => {
      live = false;
      cancelWait();
    };
  }, []);

  // 2. The resolve itself, on the split characters.
  useGSAP(
    () => {
      const h1 = ref.current;
      if (!h1 || !run) return;
      const chars = gsap.utils.toArray<HTMLElement>("[data-c]", h1);
      const mm = gsap.matchMedia();
      mm.add(motionQueries.motion, () => {
        h1.dataset.resolve = "running";
        const state = { front: 0 };
        let lastGlyphAt = -1;
        const tween = gsap.to(state, {
          front: chars.length + WINDOW,
          duration: dur.signature,
          ease: gsapEase.out,
          // After the intro, start once the lifting curtain has uncovered the headline.
          delay: run.waited ? INTRO_UNCOVER_S : 0,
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
              } else if (i < front && (reroll || !el.hasAttribute("data-g"))) {
                el.setAttribute("data-g", GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
              }
            });
          },
          onComplete() {
            markDone(h1);
            setRun(null); // back to plain text
          },
        });
      });
      // The preference flipped to reduce mid-resolve: just show the final colours.
      mm.add(motionQueries.reduce, () => markDone(h1));
      // Interrupted before completing (StrictMode's double effect, <Activity> hiding mid-resolve):
      // back to pending so the next run starts cleanly from the dim state.
      return () => {
        if (h1.dataset.resolve === "running") h1.dataset.resolve = "pending";
        for (const el of chars) {
          el.removeAttribute("data-g");
          el.removeAttribute("data-done");
        }
      };
    },
    { scope: ref, dependencies: [run], revertOnUpdate: true },
  );

  const label = line2 ? `${line1} ${line2}` : line1;
  const rows = run?.rows ?? null;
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
          <Line text={line1} tone="primary" rows={rows?.[0] ?? null} />
          {line2 ? <Line text={line2} tone="secondary" rows={rows?.[1] ?? null} /> : null}
        </span>
      </h1>
      <noscript>
        <style>{`#hero-heading[data-resolve] [data-line]{color:var(--final);animation:none}`}</style>
      </noscript>
    </>
  );
}
