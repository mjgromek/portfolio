/**
 * Hero: Anchored layout, Iris accent, headline option 1 (chosen at the Day 1 /lab checkpoint).
 * Promoted by the lead; owner: hero-motion (PLAN.md §4.1, §5.2). The text is server-rendered
 * (it's the LCP element). hero-motion adds the resolve, the intro and the live-dot pulses.
 */

import Link from "next/link";
import { Suspense } from "react";

import { Intro } from "@/components/preloader/intro";
import { buttonClasses } from "@/components/ui/button-classes";
import { featured, profile } from "@/content/profile";
import { getLatestCommits, getSnapshotCommits, type RepoCommit } from "@/lib/github/commits";
import { cn } from "@/lib/utils";

import { GitLogCard, type GitLogRow } from "./git-log-card";
import { HeroSecondaryCta } from "./hero-cta";
import { HeroHeadline } from "./hero-headline";
import styles from "./hero.module.css";

const repos = featured.map((f) => f.repo);

function toRows(commits: RepoCommit[]): GitLogRow[] {
  const byRepo = new Map(commits.map((c) => [c.repo, c]));
  return featured.flatMap((f) => {
    const c = byRepo.get(f.repo);
    return c ? [{ ...f, sha: c.sha, date: c.date, commitUrl: c.url }] : [];
  });
}

async function LiveGitLog() {
  return <GitLogCard rows={toRows(await getLatestCommits(repos))} />;
}

export function Hero() {
  const headline = profile.heroOptions[0];
  return (
    <section id="top" aria-labelledby="hero-heading" className="relative overflow-hidden">
      {/* First in the hero so its inline script runs before the headline paints. */}
      <Intro />
      <div
        aria-hidden
        className="dot-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,#000_30%,#000_70%,transparent)]"
      />
      <div className="container-page relative pt-36 pb-20 sm:pt-40 lg:pb-28">
        <p className="mb-6 flex w-fit max-w-full items-start gap-2.5 font-mono text-xs leading-relaxed text-fg-muted">
          <span aria-hidden className={cn(styles.dot, "mt-[0.55em] size-1.5 shrink-0 rounded-full bg-accent")} />
          <span className="text-balance">{profile.status.text}</span>
        </p>
        <HeroHeadline line1={headline.line1} line2={headline.line2} className="max-w-[20ch] text-display" />
        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-16">
          <div>
            <p className="max-w-[52ch] text-fg-muted">{profile.subline.text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/#work" className={buttonClasses({ variant: "primary" })}>
                See the work
              </Link>
              <HeroSecondaryCta />
            </div>
          </div>
          <Suspense fallback={<GitLogCard rows={toRows(getSnapshotCommits(repos))} />}>
            <LiveGitLog />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
