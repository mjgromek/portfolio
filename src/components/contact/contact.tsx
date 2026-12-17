/**
 * Contact: Day 1 STUB by the lead. Owner: ai-contact (PLAN.md §5.8).
 * To build: copy-email with morphing check, the contact form, Cal.com, socials, CV.
 */

import { Section } from "@/components/ui/section";
import { Todo } from "@/components/ui/todo";
import { isTodo, profile } from "@/content/profile";

import { CopyEmailButton } from "./copy-email-button";

export function Contact() {
  return (
    <Section id="contact" index={5} label="Contact" heading="Get in touch">
      <div data-reveal className="flex flex-col gap-8">
        <p className="max-w-[56ch] text-fg-muted">{profile.status.text}</p>
        <div className="flex flex-wrap items-center gap-3">
          <CopyEmailButton />
          <a
            href={`mailto:${profile.email.text}`}
            className="px-2 text-sm text-fg-muted underline decoration-hairline underline-offset-4 hover:text-fg"
          >
            {profile.email.text}
          </a>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
          <li>
            <a href={profile.github.text} className="text-fg underline decoration-hairline underline-offset-4 hover:decoration-fg">
              GitHub
            </a>
          </li>
          <li>
            {isTodo(profile.linkedin) ? (
              <Todo inline note={profile.linkedin.todo} />
            ) : (
              <a href={profile.linkedin} className="text-fg underline decoration-hairline underline-offset-4">
                LinkedIn
              </a>
            )}
          </li>
          <li>{isTodo(profile.cv) ? <Todo inline note={profile.cv.todo} /> : null}</li>
        </ul>
        <p className="rounded-card border border-dashed border-hairline p-5 label-mono">
          Placeholder · contact form in progress
        </p>
      </div>
    </Section>
  );
}
