/**
 * Hero: Anchored layout, Iris accent, headline option 1 (chosen at the Day 1 /lab checkpoint).
 * Promoted by the lead; owner: hero-motion (PLAN.md §4.1, §5.2). The text is server-rendered
 * (it's the LCP element) and is the first thing in the hero (no status line, per Michał).
 */

import Link from "next/link";
import { Suspense } from "react";

import { buttonClasses } from "@/components/ui/button-classes";
import { featured, profile, projectCards, projects, type FeaturedSlug } from "@/content/profile";
import { getLatestCommits, getSnapshotCommits, type RepoCommit } from "@/lib/github/commits";

import { GitLogCard, type GitLogRow } from "./git-log-card";
import { HeroSecondaryCta } from "./hero-cta";
import { HeroGreeting } from "./hero-greeting";
import { HeroHeadline } from "./hero-headline";

const repos = featured.map((f) => f.repo);

/** What the row's hover preview shows: name, claim (verbatim) and stack. Computed here, on the server. */
function previewFor(slug: FeaturedSlug) {
  if (slug === "ile-zostaje") {
    const c = projectCards[0];
    return { name: c.title, claim: c.claim.text, stack: c.stack };
  }
  const p = projects[slug];
  return { name: p.short, claim: p.claim.text, stack: p.stack.slice(0, 4) };
}

function toRows(commits: RepoCommit[]): GitLogRow[] {
  const byRepo = new Map(commits.map((c) => [c.repo, c]));
  return featured.flatMap((f) => {
    const c = byRepo.get(f.repo);
    return c ? [{ ...f, sha: c.sha, date: c.date, commitUrl: c.url, preview: previewFor(f.slug) }] : [];
  });
}

async function LiveGitLog() {
  return <GitLogCard rows={toRows(await getLatestCommits(repos))} />;
}

export function Hero() {
  const headline = profile.heroOptions[0];
  return (
    <section id="top" aria-labelledby="hero-heading" className="relative overflow-hidden">
      <div
        aria-hidden
        className="dot-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,#000_30%,#000_70%,transparent)]"
      />
      <div className="container-page relative pt-36 pb-20 sm:pt-40 lg:pb-28">
        <HeroHeadline line1={headline.line1} line2={headline.line2} className="max-w-[13.6em] text-display" />
        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-16">
          <div>
            <p className="max-w-[34.5em] text-fg-muted">{profile.subline.text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/#work" className={buttonClasses({ variant: "primary" })}>
                See the work
              </Link>
              <HeroSecondaryCta />
            </div>
            <HeroGreeting className="mt-10" />
          </div>
          <Suspense fallback={<GitLogCard rows={toRows(getSnapshotCommits(repos))} />}>
            <LiveGitLog />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
