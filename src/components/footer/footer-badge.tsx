"use client";

/*
 * CI status line: the latest completed ci.yml run on main, in the site's own mono type (no
 * third-party badge). It states what was checked and when, and says "failing" when it is:
 * the word "verified" never appears next to a red run. Links to the workflow runs; the tooltip
 * lists the gates. Data: getCiStatus() (lib/github/ci-status.ts), passed in by the server footer.
 */

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { CiStatus } from "@/lib/github/ci-status";

import { CI_RUNS_URL, gates } from "./gates";

const TEXT: Record<CiStatus["state"], string> = {
  passing: "ci passing",
  failing: "ci failing",
  unknown: "ci status unavailable",
};

const DOT: Record<CiStatus["state"], string> = {
  passing: "bg-accent",
  failing: "bg-danger",
  unknown: "bg-fg-faint",
};

export function FooterBadge({ status }: { status: CiStatus }) {
  const meta = status.state === "unknown" ? null : [status.date, status.sha].filter(Boolean).join(" · ");
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={CI_RUNS_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-ci-state={status.state}
          className="inline-flex min-h-11 items-center gap-2 text-fg-faint transition-colors duration-(--dur-fast) hover:text-fg-muted lg:min-h-0 lg:py-1"
        >
          <span aria-hidden className={cn("size-1.5 rounded-full", DOT[status.state])} />
          <span className={status.state === "failing" ? "text-fg-muted" : undefined}>{TEXT[status.state]}</span>
          {meta ? <span>· {meta}</span> : null}
        </a>
      </TooltipTrigger>
      <TooltipContent side="top" align="start" className="max-w-sm">
        <p className="mb-1 text-fg-muted">Every push to main runs:</p>
        <ul className="list-disc space-y-0.5 pl-4">
          {gates.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </TooltipContent>
    </Tooltip>
  );
}
