/**
 * Hero: Day 1 STUB by the lead. Owner: hero-motion (PLAN.md §4.1, §5.2).
 * Server-rendered text (LCP element). The chosen /lab layout and headline replace this after the checkpoint.
 */

import Link from "next/link";

import { buttonClasses } from "@/components/ui/button-classes";
import { profile } from "@/content/profile";

import { HeroSecondaryCta } from "./hero-cta";

export function Hero() {
  const headline = profile.heroOptions[0];
  return (
    <section id="top" aria-labelledby="hero-heading" className="relative overflow-hidden">
      <div aria-hidden className="dot-grid pointer-events-none absolute inset-0" />
      <div className="container-page relative flex min-h-[88svh] flex-col justify-end pt-32 pb-16 sm:pb-24">
        <p className="mb-6 inline-flex items-center gap-2.5 font-mono text-xs text-fg-muted">
          <span aria-hidden className="size-1.5 rounded-full bg-accent" />
          {profile.status.text}
        </p>
        <h1 id="hero-heading" className="max-w-[16ch] text-display text-fg">
          {headline.line1}
          {headline.line2 ? <span className="block text-fg-muted">{headline.line2}</span> : null}
        </h1>
        <p className="mt-8 max-w-[58ch] text-fg-muted">{profile.subline.text}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/#work" className={buttonClasses({ variant: "primary" })}>
            See the work
          </Link>
          <HeroSecondaryCta />
        </div>
      </div>
    </section>
  );
}
