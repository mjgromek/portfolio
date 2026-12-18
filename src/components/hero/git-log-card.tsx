"use client";

/**
 * "~/projects · git log" (PLAN.md §5.2). Owner: hero-motion.
 * - One row per featured project. The one-liner is curated copy (profile.ts); the repo, SHA and
 *   date are the repo's real LATEST commit (lib/github/commits.ts). The meta line says "latest
 *   commit <sha>" (Michał's wording) so the SHA never reads as the one-liner's commit.
 * - text-fg-faint is only for --surface-1: on the --surface-2 hover/focus row it becomes muted.
 * - Rows are a list of links. They stagger in once, only while the first-visit intro covers the
 *   page (otherwise they're already painted and must not flash out); ↻ replays it. No stagger
 *   under reduced motion.
 * - Hover (mouse, after a short intent delay) or keyboard focus on a row shows a preview beside
 *   the card at lg+: the screenshot, the one-liner and where the row goes. It's a visual echo of
 *   the focused link (aria-hidden, pointer-events none), so it can't trap focus.
 */

import { RotateCcwIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { afterIntro, introPlaying } from "@/components/preloader/intro-gate";
import { SHOW_TODOS, Todo } from "@/components/ui/todo";
import { isTodo, type Featured } from "@/content/profile";
import { gsap, motionQueries, useGSAP } from "@/lib/motion/gsap";
import { dur, gsapEase, reveal, staggerFor } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

import styles from "./git-log-card.module.css";
import { rowPreviews } from "./previews";

export type GitLogRow = Featured & { sha: string; date: string; commitUrl: string };

const noopSubscribe = () => () => {};
// One clock reading per page load, taken on the client only, so relative dates never touch the
// server render (prerender forbids Date.now()) and stay stable across re-renders.
let clientNow: number | null = null;
const readClientNow = () => (clientNow ??= Date.now());
/** null during prerender and hydration; the page-load time after. */
function useClientNow(): number | null {
  return useSyncExternalStore(noopSubscribe, readClientNow, () => null);
}

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "short" });
const absolute = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function relative(iso: string, now: number): string {
  const days = Math.round((new Date(iso).getTime() - now) / 86_400_000);
  if (Math.abs(days) < 1) return "today";
  if (Math.abs(days) < 30) return rtf.format(days, "day");
  if (Math.abs(days) < 365) return rtf.format(Math.round(days / 30), "month");
  return rtf.format(Math.round(days / 365), "year");
}

function CommitDate({ iso }: { iso: string }) {
  const now = useClientNow();
  const label = now === null ? absolute.format(new Date(iso)) : relative(iso, now);
  return (
    <time dateTime={iso} title={absolute.format(new Date(iso))}>
      {label}
    </time>
  );
}

function CommitLineText({ commit }: { commit: GitLogRow["commit"] }) {
  if (isTodo(commit)) return <Todo inline note={commit.todo} />;
  return (
    <>
      <span className="text-accent">
        {commit.type}
        {commit.scope ? `(${commit.scope})` : ""}:
      </span>{" "}
      {commit.subject}
    </>
  );
}

/** Mouse hover waits this long before the first preview opens (moving across the card shouldn't flash it). */
const HOVER_INTENT_MS = 120;
/** Grace period when the pointer leaves, so crossing the gap between rows doesn't close it. */
const LEAVE_GRACE_MS = 80;

/**
 * The preview's state. Kept after closing (open: false) so it can fade out with its content.
 * `fresh`: just opened, so it appears at the row instead of sliding over from the last one.
 */
type Active = { slug: string; y: number; via: "pointer" | "focus"; open: boolean; fresh: boolean };

export function GitLogCard({ rows, className }: { rows: GitLogRow[]; className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  const [active, setActive] = useState<Active | null>(null);
  const openTimer = useRef<number | undefined>(undefined);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(openTimer.current);
      window.clearTimeout(closeTimer.current);
    },
    [],
  );

  // Stagger: on load only under the intro (rows hidden behind it, revealed as it leaves); on replay always.
  useGSAP(
    () => {
      if (run === 0 && !introPlaying()) return;
      const items = gsap.utils.toArray<HTMLElement>("[data-row]", wrapRef.current);
      const mm = gsap.matchMedia();
      mm.add(motionQueries.motion, () => {
        const tween = gsap.from(items, {
          autoAlpha: 0,
          y: reveal.distance / 2,
          duration: dur.panel,
          ease: gsapEase.out,
          stagger: staggerFor(items.length),
          clearProps: "opacity,visibility,transform",
          paused: run === 0,
        });
        if (run === 0) return afterIntro(() => tween.play());
      });
    },
    { scope: wrapRef, dependencies: [run], revertOnUpdate: true },
  );

  const rowY = (el: HTMLElement) => {
    const wrap = wrapRef.current;
    if (!wrap) return 0;
    const r = el.getBoundingClientRect();
    return r.top + r.height / 2 - wrap.getBoundingClientRect().top;
  };

  const show = (slug: string, el: HTMLElement, via: Active["via"]) => {
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(openTimer.current);
    const y = rowY(el);
    // Already open: follow to the new row at once. Closed: keyboard opens at once, mouse waits for intent.
    if (active?.open) setActive({ slug, y, via, open: true, fresh: false });
    else if (via === "focus") setActive({ slug, y, via, open: true, fresh: true });
    else openTimer.current = window.setTimeout(() => setActive({ slug, y, via, open: true, fresh: true }), HOVER_INTENT_MS);
  };
  const hide = (delay = LEAVE_GRACE_MS) => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setActive((a) => (a ? { ...a, open: false } : a)), delay);
  };

  const activeRow = active ? rows.find((r) => r.slug === active.slug) : undefined;

  return (
    <div ref={wrapRef} className={cn("relative", className)}>
      <div className="edge-highlight w-full rounded-card border border-hairline bg-surface-1 font-mono text-xs">
        <div className="flex items-center justify-between gap-3 border-b border-hairline px-4 py-3 text-fg-faint sm:px-5">
          <span>~/projects · git log</span>
          <button
            type="button"
            onClick={() => setRun((r) => r + 1)}
            aria-label="Replay the git log"
            className="-mr-1.5 inline-flex size-6 items-center justify-center rounded-full text-fg-muted transition-[color,transform] duration-(--dur-fast) ease-(--ease-out) hover:text-fg active:scale-[0.97] motion-reduce:hidden"
          >
            <RotateCcwIcon className="size-3" aria-hidden />
          </button>
        </div>
        <ol
          className="flex flex-col py-1.5"
          aria-label="Featured projects, with each repo's latest commit"
          // Rows have their own hover surface and preview: the cursor stays its small idle disc here
          // (no snap rect, no label covering the commit line). Cursor contract, 1821eff.
          data-cursor-snap="off"
          onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
        >
          {rows.map((r) => (
            <li key={r.slug} data-row>
              <Link
                href={r.href}
                onPointerEnter={(e) => e.pointerType === "mouse" && show(r.slug, e.currentTarget, "pointer")}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && show(r.slug, e.currentTarget, "focus")}
                onBlur={() => hide(0)}
                className="group/row flex flex-col gap-1 px-4 py-2.5 transition-colors duration-(--dur-fast) hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-offset-[-2px] sm:px-5"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Image src="/images/avatar.jpg" alt="" width={20} height={20} className="size-5 shrink-0 rounded-full" />
                  <span className="text-fg-muted">mjgromek</span>
                  <span className="min-w-0 truncate text-fg">
                    <CommitLineText commit={r.commit} />
                  </span>
                </span>
                {/* Below sm the repo gets its own line, so "latest commit" never squeezes it to "m…". */}
                <span className="flex min-w-0 flex-col gap-0.5 pl-7 text-fg-faint transition-colors duration-(--dur-fast) group-hover/row:text-fg-muted group-focus-visible/row:text-fg-muted sm:flex-row sm:items-center sm:gap-2">
                  <span className="truncate" title={r.repo}>
                    {r.repo}
                  </span>
                  <span aria-hidden className="hidden sm:inline">
                    ·
                  </span>
                  <span className="flex shrink-0 items-center gap-2 whitespace-nowrap">
                    <span title={`Latest commit on ${r.repo}`}>
                      latest commit <span className="tabular">{r.sha.slice(0, 7)}</span>
                    </span>
                    <span aria-hidden>·</span>
                    <CommitDate iso={r.date} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>

      {activeRow && active ? <RowPreview row={activeRow} active={active} /> : null}
    </div>
  );
}

function RowPreview({ row, active }: { row: GitLogRow; active: Active }) {
  const preview = rowPreviews[row.slug];
  const caseStudy = row.href.startsWith("/work/");

  return (
    <div
      aria-hidden
      data-open={active.open ? "" : undefined}
      data-fresh={active.fresh ? "" : undefined}
      data-instant={active.via === "focus" ? "" : undefined}
      style={{ "--preview-y": `${active.y}px` } as React.CSSProperties}
      className={cn(styles.preview, "pointer-events-none absolute top-0 right-full z-10 mr-4 hidden w-[300px] lg:block")}
    >
      <div className="edge-highlight overflow-hidden rounded-card border border-hairline bg-surface-1 p-2">
        {preview ? (
          <Image
            src={preview.src}
            alt={preview.alt}
            width={preview.width}
            height={preview.height}
            sizes="284px"
            className="aspect-[16/10] w-full rounded-xl border border-hairline object-cover object-top"
          />
        ) : SHOW_TODOS ? (
          <div className="flex aspect-[16/10] w-full items-center justify-center rounded-xl border border-dashed border-[rgb(255_200_80/0.45)] px-4 text-center font-mono text-[11px] leading-relaxed text-[#f5c46b]">
            TODO(visuals): approved screenshot of {row.title}
          </div>
        ) : null}
        <div className="px-2 pt-3 pb-1.5">
          <p className="font-mono text-xs leading-relaxed text-pretty text-fg-muted">
            <CommitLineText commit={row.commit} />
          </p>
          <p className="mt-1.5 flex items-center justify-between gap-3 text-sm text-fg">
            {row.title}
            <span className="font-mono text-xs text-fg-faint">{caseStudy ? "Case study ↵" : "Selected work ↵"}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
