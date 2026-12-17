/**
 * Selected work: Day 1 STUB by the lead. Owner: case-studies (PLAN.md §5.3).
 * To build: bento (one large, two stacked), mini diagram previews, the demo-replay incident feed.
 */

import { Section } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { Todo } from "@/components/ui/todo";
import { profile, projectOrder, projects } from "@/content/profile";

const short: Record<string, string> = {
  "incident-investigator": "Incident Investigator",
  easydev: "EasyDev",
  autostyler: "AutoStyler++",
};

export function SelectedWork() {
  return (
    <Section id="work" index={1} label="Work" heading="Selected work">
      <p className="mb-12 max-w-[62ch] text-fg-muted" data-reveal>
        {profile.throughLine.text}
      </p>
      <ul className="grid gap-4 lg:grid-cols-2">
        {projectOrder.map((slug, i) => {
          const p = projects[slug];
          return (
            <li key={slug} data-reveal className={i === 0 ? "lg:row-span-2" : undefined}>
              <article className="edge-highlight flex h-full flex-col gap-5 rounded-card border border-hairline bg-surface-1 p-6 sm:p-8">
                <p className="label-mono">
                  {String(p.index).padStart(2, "0")} / {short[slug]}
                </p>
                <h3 className="text-2xl leading-tight font-medium tracking-tight text-fg">{p.title}</h3>
                <p className="text-fg-muted">{p.oneLiner.text}</p>
                {p.stack.length > 0 ? (
                  <ul className="flex flex-wrap gap-2" aria-label="Stack">
                    {p.stack.map((s) => (
                      <li key={s}>
                        <Tag>{s}</Tag>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-sm">
                  <a
                    href={p.repo}
                    className="text-fg underline decoration-hairline underline-offset-4 hover:decoration-fg"
                  >
                    Source on GitHub<span className="sr-only">: {p.title}</span>
                  </a>
                  <Todo inline note="case-study page (case-studies, Day 1 afternoon)" />
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
