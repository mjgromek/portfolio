/**
 * Selected work (PLAN.md §5.3, §5.1). Owner: case-studies.
 * Four large cards for the case studies, in `projectOrder`, each with its real capture in a light
 * browser frame (from `study.media.card ?? study.media.hero`; a labelled placeholder until visuals
 * delivers an approved capture: never a fake UI).
 * Hover (hover:hover + pointer:fine only) and keyboard focus: see bento.css (image zooms out 1.06 → 1, siblings
 * recede), plus a 16% white border and a 3px arrow nudge here. No glow, no coloured ring (the cursor carries it).
 * Card → study: shared <ViewTransition> names (components/case-study/names.ts) morph media and title.
 *
 * SLOTS (projects-more): the "Also built" card (<ProjectCardSmall>) and <MoreProjects> sit below the grid.
 */

import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";

import { loadStudy, vtName } from "@/components/case-study";
import "@/components/case-study/transitions.css";
import "./bento.css";
import { BrowserFrame } from "@/components/media";
import { MediaPlaceholder } from "@/components/case-study/media-placeholder";
import { Section } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import {
  profile,
  projectCards,
  projectOrder,
  projects,
  type ProjectSlug,
} from "@/content/profile";

import { MoreProjects } from "./more-projects";
import { ProjectCardSmall } from "./project-card-small";

async function WorkCard({ slug }: { slug: ProjectSlug }) {
  const p = projects[slug];
  const study = await loadStudy(slug);
  const img = study.media?.card ?? study.media?.hero;
  return (
    <article className="group edge-highlight relative flex h-full flex-col gap-5 rounded-card border border-hairline bg-surface-1 p-4 transition-colors duration-(--dur-fast) ease-(--ease-out) has-[a:focus-visible]:border-white/[0.16] sm:p-5 [@media(hover:hover)_and_(pointer:fine)]:hover:border-white/[0.16]">
      <ViewTransition name={vtName.media(slug)} share="morph" default="none">
        <BrowserFrame>
          <div className="aspect-[16/10] overflow-hidden">
            {img ? (
              <Image
                src={img.src}
                alt={img.alt}
                width={img.width}
                height={img.height}
                sizes="(min-width: 1024px) 560px, 100vw"
                className="bento-img h-full w-full object-cover object-top"
              />
            ) : (
              <MediaPlaceholder
                note={`capture of ${p.short} (visuals, awaiting approved contact sheet)`}
                aspect="16 / 10"
                className="h-full border-0"
              />
            )}
          </div>
        </BrowserFrame>
      </ViewTransition>
      <div className="flex flex-1 flex-col gap-4 px-2 pb-2 sm:px-3">
        <ViewTransition name={vtName.title(slug)} share="morph" default="none">
          <h3 className="text-2xl leading-tight font-medium tracking-tight text-fg">
            <Link
              href={`/work/${slug}`}
              data-cursor="Open"
              className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-3 focus-visible:after:outline-accent"
            >
              {p.title}
              <span className="sr-only">: read the case study</span>
            </Link>
          </h3>
        </ViewTransition>
        <p className="text-fg-muted">{p.oneLiner.text}</p>
        {p.stack.length > 0 ? (
          <ul className="flex flex-wrap gap-2" aria-label="Stack">
            {p.stack.slice(0, 6).map((s) => (
              <li key={s}>
                <Tag>{s}</Tag>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="relative z-10 mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-sm">
          <span aria-hidden="true" className="font-mono text-xs text-accent">
            Case study{" "}
            <span className="inline-block transition-transform duration-(--dur-fast) ease-(--ease-out) [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-[3px] group-has-[a:focus-visible]:translate-x-[3px]">
              →
            </span>
          </span>
          <a
            href={p.repo}
            className="text-fg-muted underline decoration-hairline underline-offset-4 hover:text-fg hover:decoration-fg"
          >
            Source on GitHub<span className="sr-only">: {p.title}</span>
          </a>
        </div>
      </div>
    </article>
  );
}

/** The through-line after its first sentence: that sentence is the heading (CONTENT.md). */
const throughLineRest = profile.throughLine.text.slice(profile.throughLine.text.indexOf(". ") + 2);

export function SelectedWork() {
  return (
    <Section id="work" label="Selected work" heading={profile.sectionHeadings.work} dek={throughLineRest}>
      <div className="bento">
        <ul className="grid gap-5 lg:grid-cols-2">
          {projectOrder.map((slug) => (
            <li key={slug} data-reveal className="bento-card">
              <WorkCard slug={slug} />
            </li>
          ))}
        </ul>
        {/* ── projects-more slots ── */}
        {projectCards.map((card) => (
          <div key={card.slug} className="bento-card mt-5" data-reveal>
            <ProjectCardSmall
              card={card}
              image={{
                src: "/projects/ile-zostaje/en.webp",
                alt: "Ile zostaje calculator in English with a gross amount entered and the breakdown shown",
                width: 2880,
                height: 2192,
              }}
            />
          </div>
        ))}
      </div>
      <MoreProjects className="mt-12" />
    </Section>
  );
}
