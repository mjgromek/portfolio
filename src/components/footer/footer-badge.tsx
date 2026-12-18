"use client";

/*
 * Verified-build badge: GitHub's own status badge for ci.yml on main (a plain <img> with an
 * explicit size, so no layout shift), linking to the workflow runs. The tooltip lists the gates.
 * The link text is the accessible name; the image is decorative to avoid reading it twice.
 */

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

import { CI_BADGE_URL, CI_RUNS_URL, gates } from "./gates";

export function FooterBadge() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={CI_RUNS_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Verified build: CI status on main, opens GitHub Actions"
          className="inline-flex items-center gap-2 rounded-md py-1 text-fg-faint transition-colors duration-150 hover:text-fg-muted"
        >
          <span>verified build</span>
          {/* eslint-disable-next-line @next/next/no-img-element -- external SVG badge, fixed size */}
          <img src={CI_BADGE_URL} alt="" width={76} height={20} loading="lazy" decoding="async" className="h-5 w-[76px]" />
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
