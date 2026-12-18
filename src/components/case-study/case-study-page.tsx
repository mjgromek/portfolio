/**
 * Case-study page template, shared by all four studies (server component).
 * Header → full-bleed hero → [sticky TOC | sections in CONTENT.md order] → next project.
 * Facts come from `projects[slug]` (profile.ts); per-project extras (diagram, media, overrides)
 * come from `loadStudy(slug)`: see load-study.ts for the plug-in convention.
 * Todo sections render <Todo> in dev/previews and disappear (with their TOC entry) in production.
 */

import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";

import { BrowserFrame, InViewVideo, ZoomGallery } from "@/components/media";
import { buttonClasses } from "@/components/ui/button-classes";
import { Tag } from "@/components/ui/tag";
import { SHOW_TODOS, Todo } from "@/components/ui/todo";
import {
  isTodo,
  projectOrder,
  projects,
  type CaseSection,
  type Fact,
  type Project,
  type ProjectSlug,
} from "@/content/profile";

import { CaseTitle } from "./case-title";
import { KeyDecision } from "./key-decision";
import { MediaPlaceholder } from "./media-placeholder";
import { vtName } from "./names";
import { Toc, type TocItem } from "./toc";
import type { Study } from "./types";
import "./transitions.css";

const SECTION_ORDER: CaseSection[] = ["problem", "constraints", "architecture", "decisions", "limits", "outcome", "stack", "links"];

const SECTION_LABEL: Record<CaseSection, string> = {
  problem: "Problem",
  constraints: "Constraints",
  architecture: "Architecture",
  decisions: "Key decisions",
  limits: "What broke",
  outcome: "Outcome",
  stack: "Stack",
  links: "Links",
};

function isVisible(project: Project, study: Study, key: CaseSection): boolean {
  const content = project.sections[key];
  if (study.sections?.[key] || study.after?.[key]) return true;
  if (key === "architecture" && study.diagram) return true;
  if (!isTodo(content)) return true;
  return SHOW_TODOS;
}

/** Links to the repo and live demo are labelled, never printed: a host name can carry a name we don't publish. */
function linkLabel(url: string): string {
  return url.includes("github.com") ? "Source on GitHub" : "Live demo";
}

function FactText({ text }: { text: string }) {
  const m = text.match(/^(.*?)(https?:\/\/\S+)(.*)$/);
  if (!m) return <>{text}</>;
  const [, before, url, after] = m;
  // "Live demo: <url>" collapses to a labelled link; other prefixes are kept.
  const prefix = /^Live demo:\s*$/.test(before) ? "" : before;
  return (
    <>
      {prefix}
      <a href={url} className="text-fg underline decoration-hairline underline-offset-4 hover:decoration-fg">
        {linkLabel(url)}
      </a>
      {after}
    </>
  );
}

function Prose({ facts }: { facts: Fact[] }) {
  return (
    <div className="flex max-w-[62ch] flex-col gap-4 text-fg-muted">
      {facts.map((f) => (
        <p key={f.id}>
          <FactText text={f.text} />
        </p>
      ))}
    </div>
  );
}

function Outcome({ facts }: { facts: Fact[] }) {
  return (
    <ul className="flex max-w-[62ch] flex-col gap-3 text-fg-muted">
      {facts.map((f) => (
        <li key={f.id} className="relative pl-5 before:absolute before:top-[0.7em] before:left-0 before:size-1.5 before:rounded-full before:bg-accent">
          <FactText text={f.text} />
        </li>
      ))}
    </ul>
  );
}

function SectionBody({ project, study, sectionKey }: { project: Project; study: Study; sectionKey: CaseSection }) {
  const override = study.sections?.[sectionKey];
  const content = project.sections[sectionKey];
  let body: React.ReactNode;

  if (override) {
    body = override;
  } else if (isTodo(content)) {
    body = <Todo note={content.todo} />;
  } else if (sectionKey === "decisions") {
    body = content.map((f) => <KeyDecision key={f.id}>{f.text}</KeyDecision>);
  } else if (sectionKey === "outcome") {
    body = <Outcome facts={content} />;
  } else if (sectionKey === "stack") {
    body =
      project.stack.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label="Stack">
          {project.stack.map((s) => (
            <li key={s}>
              <Tag>{s}</Tag>
            </li>
          ))}
        </ul>
      ) : (
        <Prose facts={content} />
      );
  } else if (sectionKey === "links") {
    body = <ProjectLinks project={project} />;
  } else {
    body = <Prose facts={content} />;
  }

  return (
    <>
      {body}
      {sectionKey === "architecture" && study.diagram ? study.diagram : null}
      {study.after?.[sectionKey]}
    </>
  );
}

function ProjectLinks({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap gap-3">
      <a href={project.repo} className={buttonClasses({ variant: "outline", size: "sm" })}>
        Source on GitHub
      </a>
      {project.live ? (
        <a href={project.live} className={buttonClasses({ variant: "outline", size: "sm" })}>
          Live demo
        </a>
      ) : null}
      {project.testRun ? (
        <a href={project.testRun.repo} className={buttonClasses({ variant: "outline", size: "sm" })}>
          Test run repository
        </a>
      ) : null}
    </div>
  );
}

function CaseHeader({ project }: { project: Project }) {
  const label = `${String(project.index).padStart(2, "0")} / ${project.short}`;
  const context = project.context && !isTodo(project.context) ? project.context : null;
  return (
    <header className="container-page pt-32 pb-10 sm:pt-40">
      <Link
        href="/#work"
        className="mb-8 inline-flex items-center gap-2 font-mono text-xs text-fg-muted transition-colors duration-(--dur-fast) hover:text-fg"
      >
        <span aria-hidden="true">←</span> Selected work
      </Link>
      <p className="label-mono mb-4">{label}</p>
      <ViewTransition name={vtName.title(project.slug)} share="morph" default="none">
        <CaseTitle>{project.title}</CaseTitle>
      </ViewTransition>
      <p className="mt-6 max-w-[58ch] text-lg text-fg-muted">{project.oneLiner.text}</p>
      {context ? <p className="mt-3 max-w-[58ch] text-fg-faint">{context.map((c) => c.text).join(" ")}</p> : null}
      <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 font-mono text-xs text-fg-muted">
        {project.stack.length > 0 ? (
          <div>
            <dt className="sr-only">Stack</dt>
            <dd className="max-w-[70ch]">{project.stack.join(" · ")}</dd>
          </div>
        ) : null}
        {project.license ? (
          <div>
            <dt className="sr-only">License</dt>
            <dd>{project.license} licence</dd>
          </div>
        ) : null}
      </dl>
      <div className="mt-8">
        <ProjectLinks project={project} />
      </div>
    </header>
  );
}

function Hero({ project, study }: { project: Project; study: Study }) {
  const hero = study.media?.hero;
  if (!hero && !SHOW_TODOS) return null;
  return (
    <div className="mx-auto w-full max-w-[1480px] px-[max(12px,calc(var(--gutter)/2))] pb-6">
      <ViewTransition name={vtName.media(project.slug)} share="morph" default="none">
        <BrowserFrame>
          {hero ? (
            <Image
              src={hero.src}
              alt={hero.alt}
              width={hero.width}
              height={hero.height}
              preload
              fetchPriority="high"
              sizes="(min-width: 1480px) 1456px, 100vw"
              className="block h-auto w-full"
            />
          ) : (
            <MediaPlaceholder note={`hero capture of ${project.short} (visuals, after Michał approves the contact sheet)`} />
          )}
        </BrowserFrame>
      </ViewTransition>
    </div>
  );
}

function NextProject({ slug }: { slug: ProjectSlug }) {
  const next = projects[projectOrder[(projectOrder.indexOf(slug) + 1) % projectOrder.length]];
  return (
    <nav aria-label="Next project" className="container-page border-t border-hairline py-16">
      <p className="label-mono mb-4">Next project</p>
      <Link
        href={`/work/${next.slug}`}
        transitionTypes={["case-next"]}
        className="group block max-w-[24ch] text-[clamp(28px,4vw,48px)] leading-[1.05] font-[540] tracking-[-0.03em] text-fg"
      >
        <span className="underline decoration-transparent underline-offset-[0.18em] transition-[text-decoration-color] duration-(--dur-base) group-hover:decoration-accent">
          {next.title}
        </span>
        <span aria-hidden="true" className="ml-3 inline-block text-accent transition-transform duration-(--dur-base) ease-(--ease-out) group-hover:translate-x-1">
          →
        </span>
      </Link>
    </nav>
  );
}

export function CaseStudyPage({ slug, study }: { slug: ProjectSlug; study: Study }) {
  const project = projects[slug];
  const keys = SECTION_ORDER.filter((k) => isVisible(project, study, k));
  const toc: TocItem[] = keys.map((k) => ({ id: k, label: SECTION_LABEL[k] }));
  const gallery = study.media?.gallery ?? [];
  const videos = study.media?.videos ?? [];

  return (
    <article>
      <CaseHeader project={project} />
      <Hero project={project} study={study} />
      <div className="container-page grid gap-x-16 pt-16 pb-24 lg:grid-cols-[200px_minmax(0,1fr)]">
        <aside className="relative">
          <div className="sticky top-28">
            <Toc items={toc} />
          </div>
        </aside>
        <div className="flex min-w-0 flex-col gap-20">
          {keys.map((key) => (
            <section key={key} id={key} aria-labelledby={`${key}-h`} className="scroll-mt-28">
              <h2 id={`${key}-h`} className="mb-6 text-h2 text-fg">
                {SECTION_LABEL[key]}
              </h2>
              <SectionBody project={project} study={study} sectionKey={key} />
              {key === "outcome" && videos.length > 0 ? (
                <div className="mt-8 flex flex-col gap-6">
                  {videos.map((v) => (
                    <figure key={v.poster}>
                      <BrowserFrame>
                        <InViewVideo sources={v.sources} poster={v.poster} width={v.width} height={v.height} label={v.label} />
                      </BrowserFrame>
                      {v.caption ? <figcaption className="mt-3 font-mono text-xs text-fg-faint">{v.caption}</figcaption> : null}
                    </figure>
                  ))}
                </div>
              ) : null}
              {key === "outcome" && gallery.length > 0 ? <ZoomGallery images={gallery} className="mt-8" /> : null}
              {key === "outcome" && gallery.length === 0 && videos.length === 0 && !study.media?.hero ? (
                <MediaPlaceholder note={`gallery captures of ${project.short} (visuals)`} aspect="21 / 9" className="mt-8 rounded-lg" />
              ) : null}
            </section>
          ))}
        </div>
      </div>
      <NextProject slug={slug} />
    </article>
  );
}
