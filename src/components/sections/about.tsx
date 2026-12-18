/**
 * About. Owner: projects-more.
 * The paragraph is profile.summary verbatim; the first-person version waits on Michał's wording approval.
 */

import Image from "next/image";
import { Section } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { Todo } from "@/components/ui/todo";
import { activities, education, isTodo, profile, skills, spokenLanguages } from "@/content/profile";

export function About() {
  return (
    <Section id="about" index={4} label="About" heading="About">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div data-reveal className="flex flex-col gap-4">
          {profile.photo && !isTodo(profile.photo) ? (
            <Image
              src={profile.photo.src}
              alt={profile.photo.alt}
              width={1254}
              height={1254}
              sizes="(min-width: 1024px) 380px, (min-width: 640px) 384px, 90vw"
              className="aspect-[4/5] w-full max-w-sm rounded-card border border-hairline object-cover"
            />
          ) : (
            <div className="flex aspect-[4/5] w-full max-w-sm items-center justify-center rounded-card border border-dashed border-hairline">
              <Todo note={profile.photo.todo} className="mx-4" />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-12">
          <p data-reveal className="max-w-[62ch] text-lg leading-relaxed text-fg">
            {profile.summary.text}
          </p>
          <Todo note="Michał to approve the About wording (first-person draft pending)" className="-mt-8 self-start" />

          <div data-reveal className="flex flex-col gap-4">
            <h3 className="label-mono">Education</h3>
            <ul className="flex flex-col gap-6">
              {education.map((e) => (
                <li key={e.id} className="flex flex-col gap-1.5">
                  <p className="font-medium text-fg">
                    {e.degree} · {e.school}
                  </p>
                  <p className="font-mono text-sm text-fg-faint tabular">
                    {e.start} – {e.end}
                    {e.expected ? " (expected)" : ""}
                  </p>
                  {e.highlights.map((h) => (
                    <p key={h.id} className="max-w-[68ch] text-sm text-fg-muted">
                      {h.text}
                    </p>
                  ))}
                </li>
              ))}
            </ul>
          </div>

          <div data-reveal className="flex flex-col gap-4">
            <h3 className="label-mono">Skills</h3>
            <dl className="flex flex-col gap-4">
              {skills.map((s) => (
                <div key={s.id} className="grid gap-2 sm:grid-cols-[150px_1fr]">
                  <dt className="text-sm text-fg-muted">{s.group}</dt>
                  <dd className="flex flex-wrap gap-2">
                    {s.items.map((item) => (
                      <Tag key={item}>{item}</Tag>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div data-reveal className="flex flex-col gap-3">
            <h3 className="label-mono">Languages</h3>
            <p className="text-fg-muted">{spokenLanguages.map((l) => l.text).join(" · ")}</p>
          </div>

          <div data-reveal className="flex flex-col gap-4">
            <h3 className="label-mono">Activities</h3>
            <ul className="flex flex-col gap-3">
              {activities.map((a) => (
                <li key={a.id} className="max-w-[68ch] text-fg-muted">
                  <span className="text-fg">{a.title}:</span> {a.text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}
