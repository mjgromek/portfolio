"use client";

/** Variant 1 · "Centered" (Inkflow). Axis: symmetric, type-led; the dot field is the only image. */

import type { HeroCopy } from "@/content/profile";
import { profile } from "@/content/profile";

import { HeroCtas, ResolvingHeadline, StatusLine } from "../shared";

export function Centered({ copy }: { copy: HeroCopy }) {
  return (
    <section id="top" aria-label="Hero" className="relative overflow-hidden">
      <div
        aria-hidden
        className="dot-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_60%_55%_at_50%_45%,#000_30%,transparent_75%)]"
      />
      <div className="container-page relative flex min-h-[92svh] flex-col items-center justify-center pt-32 pb-20 text-center">
        <StatusLine className="mb-8" />
        <ResolvingHeadline copy={copy} className="max-w-[18ch] text-balance" />
        <p className="mt-8 max-w-[56ch] text-balance text-fg-muted">{profile.subline.text}</p>
        <HeroCtas className="mt-10 justify-center" />
      </div>
    </section>
  );
}
