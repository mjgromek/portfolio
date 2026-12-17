"use client";

/** Variant 2 · "Anchored" (Dharmesh / Nyxgate). Axis: asymmetric, evidence-led; a left-anchored
 * headline over a row that pairs the pitch with a live (simulated) incident feed showing the work's idea. */

import type { HeroCopy } from "@/content/profile";
import { profile } from "@/content/profile";

import { HeroCtas, IncidentFeed, ResolvingHeadline, StatusLine } from "../shared";

export function Anchored({ copy }: { copy: HeroCopy }) {
  return (
    <section id="top" aria-label="Hero" className="relative overflow-hidden">
      <div
        aria-hidden
        className="dot-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_top,#000_20%,transparent_85%)]"
      />
      <div className="container-page relative flex min-h-[92svh] flex-col justify-end pt-32 pb-28">
        <StatusLine className="mb-6" />
        <ResolvingHeadline copy={copy} className="max-w-[20ch]" />
        <div className="mt-10 grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16">
          <div>
            <p className="max-w-[52ch] text-fg-muted">{profile.subline.text}</p>
            <HeroCtas className="mt-8" />
          </div>
          <IncidentFeed />
        </div>
      </div>
    </section>
  );
}
