/**
 * Selected work (PLAN.md §5.3). Owner: case-studies.
 * One full-width row per case study, in `projectOrder`. The row leads with that project's sentence of
 * the through-line (verbatim, CONTENT.md) and pairs it with a proof figure (proofs.tsx): the artifact
 * that shows the claim, not a shrunk screenshot. The real captures live on the case-study pages.
 * Interaction: quiet. The whole row is the case-study link; hover/focus brightens that row's figure border
 * and nudges its arrow. Nothing happens to the other rows. Title morphs into the case-study title.
 * Below: "Also built", one quiet list for projects without a case study.
 */

import { ArrowRight } from "lucide-react";
import { ViewTransition } from "react";

import { vtName } from "@/components/case-study";
import "@/components/case-study/transitions.css";
import { GitHubIcon } from "@/components/ui/github-icon";
import { Section } from "@/components/ui/section";
import {
  isTodo,
  moreProjects,
  profile,
  projectCards,
  projectOrder,
  projects,
  type ProjectSlug,
} from "@/content/profile";
import Link from "next/link";

import { proofs } from "./proofs";
import { Claim, Wordmark } from "./wordmark";

const fine = "[@media(hover:hover)_and_(pointer:fine)]";

function WorkRow({ slug }: { slug: ProjectSlug }) {
  const p = projects[slug];
  const ProofFigure = proofs[slug];
  return (
    <article className="group/row relative grid gap-8 py-12 sm:py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
      <div className="flex flex-col">
        <ViewTransition name={vtName.title(slug)} share="morph" default="none">
          <h3 className="text-[clamp(40px,3vw+14px,60px)] leading-none font-[560] tracking-[-0.04em] text-fg">
            <Link
              href={`/work/${slug}`}
              data-cursor="Open"
              className="after:absolute after:inset-0 after:z-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
            >
              <Wordmark slug={slug} name={p.short} />
              <span className="sr-only">: read the case study</span>
            </Link>
          </h3>
        </ViewTransition>
        <p className="mt-6 max-w-[26ch] text-[clamp(20px,0.6vw+16px,24px)] leading-snug font-medium tracking-[-0.015em] text-balance text-fg">
          <Claim text={p.claim.text} name={p.short === "AutoStyler++" ? "AutoStyler" : p.short} />
        </p>
        <p className="mt-4 max-w-[48ch] text-pretty text-fg-muted">{p.oneLiner.text}</p>
        <p className="mt-4 max-w-[52ch] text-sm text-fg-faint">
          <span className="sr-only">Stack: </span>
          {p.stack.slice(0, 6).join(" · ")}
        </p>
        <div className="mt-8 flex items-center gap-4 text-sm lg:mt-auto lg:pt-10">
          <span aria-hidden className="inline-flex items-center gap-1.5 font-medium text-fg">
            Read the case study
            <ArrowRight
              className={`size-4 text-accent transition-transform duration-(--dur-fast) ease-(--ease-out) group-has-[a:focus-visible]/row:translate-x-[3px] ${fine}:group-hover/row:translate-x-[3px]`}
              strokeWidth={2}
            />
          </span>
          <a
            href={p.repo}
            aria-label={`${p.short} source on GitHub`}
            title="Source on GitHub"
            className="relative z-10 ml-auto grid size-11 place-items-center rounded-full border border-hairline text-fg-muted transition-colors duration-(--dur-fast) ease-(--ease-out) hover:border-white/[0.16] hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:ml-0"
          >
            <GitHubIcon className="size-5" />
          </a>
        </div>
      </div>
      <div
        className={`edge-highlight rounded-card border border-hairline bg-surface-1 p-6 transition-colors duration-(--dur-fast) ease-(--ease-out) group-has-[a:focus-visible]/row:border-white/[0.16] sm:p-8 ${fine}:group-hover/row:border-white/[0.16]`}
      >
        <ProofFigure />
      </div>
    </article>
  );
}

/** Projects without a case study, one line each. */
function AlsoBuilt() {
  const rows = [
    ...projectCards.map((c) => ({ key: c.slug, title: c.title, line: c.oneLiner.text, href: c.repo })),
    ...moreProjects
      .filter((m) => m.placement && !isTodo(m.placement))
      .map((m) => ({ key: m.slug, title: m.title, line: m.oneLiner.text, href: m.repo })),
  ];
  if (rows.length === 0) return null;
  return (
    <div className="mt-16 sm:mt-20">
      <h3 className="text-lg font-medium text-fg">Also built</h3>
      <ul className="mt-5 border-t border-hairline">
        {rows.map((r) => (
          <li key={r.key} className="border-b border-hairline">
            <a
              href={r.href}
              className="group/also grid gap-1 py-5 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto] sm:items-baseline sm:gap-8"
            >
              <span className="font-medium text-fg">{r.title}</span>
              <span className="max-w-[70ch] text-sm text-fg-muted">{r.line}</span>
              <span className="hidden text-fg-faint transition-colors duration-(--dur-fast) group-hover/also:text-fg group-focus-visible/also:text-fg sm:block">
                <GitHubIcon className="size-5" />
              </span>
              <span className="sr-only">: source on GitHub</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SelectedWork() {
  return (
    <Section id="work" label="Selected work" heading={profile.sectionHeadings.work}>
      <ul className="border-t border-hairline">
        {projectOrder.map((slug) => (
          <li key={slug} data-reveal className="border-b border-hairline">
            <WorkRow slug={slug} />
          </li>
        ))}
      </ul>
      <AlsoBuilt />
    </Section>
  );
}
