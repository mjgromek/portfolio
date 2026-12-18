/**
 * Experience: vertical timeline, mono dates, newest first (Codehive, then Albert Heijn and Lidl).
 * Facts are rendered exactly as in profile.ts. Owner: projects-more.
 */

import { Section } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { Todo } from "@/components/ui/todo";
import { experience, profile } from "@/content/profile";

const { sectionHeadings } = profile;

export function Experience() {
  return (
    <Section id="experience" label="Experience" heading={sectionHeadings.experience}>
      <ol className="relative flex flex-col gap-14">
        {experience.map((job, i) => {
          const current = job.end === "present";
          return (
            <li
              key={job.id}
              data-reveal
              className="relative grid gap-3 pl-7 sm:grid-cols-[180px_1fr] sm:gap-10 sm:pl-0"
            >
              {/* rail + node: sits in the left gutter on mobile, between date and content on sm+ */}
              <span
                aria-hidden
                className={
                  "absolute left-[3px] top-2 w-px bg-hairline sm:left-[180px] sm:ml-[19px] " +
                  (i === experience.length - 1 ? "h-4" : "-bottom-14")
                }
              />
              <span
                aria-hidden
                className={
                  "absolute left-0 top-[7px] size-[7px] rounded-full sm:left-[180px] sm:ml-[16px] " +
                  (current ? "bg-accent" : "border border-fg-faint bg-bg")
                }
              />
              <p className="font-mono text-sm text-fg-faint tabular">
                {job.start} – {job.end === "present" ? "Present" : job.end}
              </p>
              <div className="flex flex-col gap-3 sm:pl-8">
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
          );
        })}
      </ol>
    </Section>
  );
}
