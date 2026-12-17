"use client";

/**
 * "~/projects · git log": promoted by the lead at the Day 1 checkpoint (v0). Owner: hero-motion.
 * Rows are real repos with real SHAs and dates (lib/github/commits.ts); the one-liners are curated
 * copy from profile.ts. Rows stagger in once (no loop) with a replay button; no stagger under
 * reduced motion. TODO(hero-motion): hover/focus preview (real screenshot from visuals + one-liner
 * + case-study link).
 */

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";

import { Todo } from "@/components/ui/todo";
import { isTodo, type Featured } from "@/content/profile";
import { gsap, motionQueries, useGSAP } from "@/lib/motion/gsap";
import { dur, gsapEase, stagger } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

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

export function GitLogCard({ rows, className }: { rows: GitLogRow[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);

  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>("[data-row]", ref.current);
      const mm = gsap.matchMedia();
      mm.add(motionQueries.motion, () => {
        gsap.from(items, {
          autoAlpha: 0,
          y: 8,
          duration: dur.base,
          ease: gsapEase.out,
          stagger: Math.min(0.07, stagger.maxTotal / Math.max(items.length, 1)),
          delay: run === 0 ? 0.35 : 0,
          clearProps: "all",
        });
      });
    },
    { scope: ref, dependencies: [run], revertOnUpdate: true },
  );

  return (
    <div
      ref={ref}
      className={cn("edge-highlight w-full rounded-card border border-hairline bg-surface-1 font-mono text-xs", className)}
    >
      <div className="flex items-center justify-between gap-3 border-b border-hairline px-4 py-3 text-fg-faint sm:px-5">
        <span>~/projects · git log</span>
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          aria-label="Replay the git log"
          className="-mr-1.5 rounded-full px-1.5 py-0.5 text-fg-muted transition-colors duration-(--dur-fast) hover:text-fg"
        >
          ↻
        </button>
      </div>
      <ol className="flex flex-col py-1.5" aria-label="Featured projects, latest commits">
        {rows.map((r) => (
          <li key={r.slug} data-row>
            <Link
              href={r.href}
              className="group/row flex flex-col gap-1 px-4 py-2.5 transition-colors duration-(--dur-fast) hover:bg-surface-2 focus-visible:bg-surface-2 sm:px-5"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Image src="/images/avatar.jpg" alt="" width={20} height={20} className="size-5 shrink-0 rounded-full" />
                <span className="text-fg-muted">mjgromek</span>
                <span className="min-w-0 truncate text-fg">
                  {isTodo(r.commit) ? (
                    <Todo inline note={r.commit.todo} />
                  ) : (
                    <>
                      <span className="text-accent">
                        {r.commit.type}
                        {r.commit.scope ? `(${r.commit.scope})` : ""}:
                      </span>{" "}
                      {r.commit.subject}
                    </>
                  )}
                </span>
              </span>
              <span className="flex items-center gap-2 pl-7 text-fg-faint">
                <span className="truncate">{r.repo}</span>
                <span aria-hidden>·</span>
                <span className="tabular">{r.sha.slice(0, 7)}</span>
                <span aria-hidden>·</span>
                <CommitDate iso={r.date} />
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
