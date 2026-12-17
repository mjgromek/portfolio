/**
 * Experience: Day 1 STUB by the lead. Owner: case-studies (PLAN.md §5.5).
 * To build: vertical timeline with mono dates. Facts exactly as CONTENT.md.
 */

import { Section } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { Todo } from "@/components/ui/todo";
import { experience } from "@/content/profile";

export function Experience() {
  return (
    <Section id="experience" index={3} label="Experience" heading="Experience">
      <ol className="flex flex-col gap-12">
        {experience.map((job) => (
          <li key={job.id} data-reveal className="grid gap-3 sm:grid-cols-[180px_1fr] sm:gap-10">
            <p className="font-mono text-sm text-fg-faint tabular">
              {job.start} – {job.end === "present" ? "Present" : job.end}
            </p>
            <div className="flex flex-col gap-3">
              <h3 className="text-lg font-medium text-fg">
                {job.role} · {job.org}
                {job.placement ? <span className="text-fg-muted">, placed at {job.placement}</span> : null}
                <span className="text-fg-muted"> ({job.employment})</span>
              </h3>
              <ul className="flex max-w-[68ch] flex-col gap-2 text-fg-muted">
                {job.bullets.map((b) => (
                  <li key={b.id}>{b.text}</li>
                ))}
              </ul>
              {job.stack ? (
                <ul className="flex flex-wrap gap-2 pt-1" aria-label="Stack">
                  {job.stack.map((s) => (
                    <li key={s}>
                      <Tag>{s}</Tag>
                    </li>
                  ))}
                </ul>
              ) : null}
              {job.todos?.map((t) => <Todo key={t.todo} note={t.todo} />)}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
