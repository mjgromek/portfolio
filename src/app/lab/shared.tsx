"use client";

/**
 * /lab building blocks shared by both hero layouts. Rough by design: hero-motion builds the final
 * resolve. Everything here reads CONTENT.md facts from profile.ts; the incident feed is a simulated,
 * clearly labelled demo (CONTENT.md: "simulated, clearly labelled as a demo").
 */

import Link from "next/link";
import { useRef, useState } from "react";

import { HeroSecondaryCta } from "@/components/hero/hero-cta";
import { buttonClasses } from "@/components/ui/button-classes";
import { profile, type HeroCopy } from "@/content/profile";
import { gsap, motionQueries, useGSAP } from "@/lib/motion/gsap";
import { dur, gsapEase } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

const GLYPHS = "01<>/[]{}#*+=_";

/** Two-tone headline that resolves from mono glyphs into Geist (≤ 0.8 s). Fades under reduced motion. */
export function ResolvingHeadline({ copy, className }: { copy: HeroCopy; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const h1 = ref.current;
      if (!h1) return;
      const mm = gsap.matchMedia();
      mm.add(motionQueries.motion, () => {
        // Lock the height so glyph widths can't reflow the content below (no CLS).
        h1.style.height = `${h1.offsetHeight}px`;
        const tl = gsap.timeline({
          onComplete: () => {
            h1.style.height = "";
          },
        });
        gsap.utils.toArray<HTMLElement>("[data-line]", h1).forEach((line, i) => {
          tl.to(
            line,
            {
              duration: 0.62,
              ease: "none",
              immediateRender: true,
              scrambleText: {
                text: line.dataset.line ?? "",
                chars: GLYPHS,
                revealDelay: 0.12,
                speed: 0.7,
                tweenLength: false,
                oldClass: "lab-glyph",
              },
            },
            i * 0.14,
          );
        });
        return () => {
          h1.style.height = "";
        };
      });
      mm.add(motionQueries.reduce, () => {
        gsap.from(h1, { opacity: 0, duration: dur.base, ease: gsapEase.out });
      });
    },
    { scope: ref },
  );

  return (
    <h1 ref={ref} className={cn("text-display text-fg", className)}>
      <span data-line={copy.line1} className="block">
        {copy.line1}
      </span>
      {copy.line2 ? (
        // Option 3's second line is a byline, so it's set at h2 size (copy unchanged).
        <span
          data-line={copy.line2}
          className={cn("block text-fg-muted", copy.id === 3 && "mt-4 text-h2")}
        >
          {copy.line2}
        </span>
      ) : null}
    </h1>
  );
}

export function StatusLine({ className }: { className?: string }) {
  return (
    <p className={cn("flex w-fit max-w-full items-start gap-2.5 font-mono text-xs leading-relaxed text-fg-muted", className)}>
      <span aria-hidden className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-accent" />
      <span className="text-balance">{profile.status.text}</span>
    </p>
  );
}

export function HeroCtas({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      <Link href="/#work" className={buttonClasses({ variant: "primary" })}>
        See the work
      </Link>
      <HeroSecondaryCta />
    </div>
  );
}

// ── incident feed (demo replay) ──────────────────────────────────────────────

type FeedEntry = { t: string; kind: "read" | "gate" | "claim" | "unknown"; text: string; cite?: string };

/** Simulated. Mirrors the documented behaviour (read-only, cites evidence, says "insufficient evidence"); no real numbers. */
const FEED: FeedEntry[] = [
  { t: "00:00", kind: "read", text: "logs · checkout-service · last 30 min" },
  { t: "00:01", kind: "read", text: "metrics · error rate, latency" },
  { t: "00:02", kind: "read", text: "deploy history · checkout-service" },
  { t: "00:03", kind: "gate", text: "restart pod → rejected: identity is read-only" },
  { t: "00:04", kind: "claim", text: "errors begin right after the latest deploy", cite: "deploys, logs" },
  { t: "00:05", kind: "claim", text: "timeouts are on the payments call", cite: "logs" },
  { t: "00:06", kind: "unknown", text: "root cause in the payments provider?" },
];

const KIND_LABEL: Record<FeedEntry["kind"], string> = {
  read: "READ",
  gate: "GATE",
  claim: "CLAIM",
  unknown: "INSUFFICIENT EVIDENCE",
};

/** Adds an entry every ~1.4 s, stops after the last (≤ 8), never loops. Reduced motion: all entries at once. */
export function IncidentFeed({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);

  useGSAP(
    () => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]", ref.current);
      const mm = gsap.matchMedia();
      mm.add(motionQueries.motion, () => {
        gsap.set(rows, { autoAlpha: 0, y: 6 });
        gsap.to(rows, {
          autoAlpha: 1,
          y: 0,
          duration: dur.fast,
          ease: gsapEase.out,
          stagger: 1.4,
          delay: 0.9,
        });
      });
    },
    { scope: ref, dependencies: [run], revertOnUpdate: true },
  );

  return (
    <div
      ref={ref}
      className={cn(
        "edge-highlight w-full rounded-card border border-hairline bg-surface-1 p-4 font-mono text-xs sm:p-5",
        className,
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-3 text-fg-faint">
        <span className="uppercase tracking-wider">incident-investigator</span>
        <span className="flex items-center gap-2">
          <span className="rounded-full border border-hairline px-2 py-0.5 text-[10px] uppercase tracking-wider">
            demo replay · simulated
          </span>
          <button
            type="button"
            onClick={() => setRun((r) => r + 1)}
            aria-label="Replay the demo"
            className="rounded-full px-1.5 py-0.5 text-fg-muted transition-colors duration-(--dur-fast) hover:text-fg"
          >
            ↻
          </button>
        </span>
      </div>
      <ol className="flex flex-col gap-1.5" aria-label="Simulated incident investigation">
        {FEED.map((e) => (
          <li key={e.t} data-row className="grid grid-cols-[3.2rem_1fr] gap-2 leading-relaxed">
            <span className="text-fg-faint tabular">{e.t}</span>
            <span className="text-fg-muted">
              <span
                className={cn(
                  "mr-2",
                  e.kind === "claim" && "text-accent",
                  e.kind === "gate" && "text-danger",
                  e.kind === "unknown" && "text-fg",
                )}
              >
                {KIND_LABEL[e.kind]}
              </span>
              {e.text}
              {e.cite ? <span className="ml-2 text-fg-faint">[{e.cite}]</span> : null}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
