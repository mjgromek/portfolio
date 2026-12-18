/**
 * Contact: Day 1 STUB by the lead. Owner: contact (PLAN.md §5.8).
 */

import { Section } from "@/components/ui/section";
import { Todo } from "@/components/ui/todo";
import { isTodo, profile } from "@/content/profile";

import { ContactForm } from "./contact-form";
import { buttonClasses } from "@/components/ui/button-classes";

import { BookCall } from "./book-call";
import { CopyEmailButton } from "./copy-email-button";
import { CvLink } from "./cv-link";

export function Contact() {
  return (
    <Section id="contact" index={5} label="Contact" heading="Get in touch">
      <div data-reveal className="flex flex-col gap-8">
        <p className="max-w-[56ch] text-fg-muted">{profile.status.text}</p>
        <div className="flex flex-wrap items-center gap-3">
          <CopyEmailButton />
          <BookCall className={buttonClasses({ variant: "outline", className: "no-underline" })}>
            Book a 20-min call
          </BookCall>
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
          <li>
            {isTodo(profile.cv) ? (
              <Todo inline note={profile.cv.todo} />
            ) : (
              <CvLink
                href={profile.cv.href}
                className="text-fg underline decoration-hairline underline-offset-4 hover:decoration-fg"
              />
            )}
          </li>
        </ul>
        <div className="max-w-xl">
          <ContactForm />
        </div>
      </div>
    </Section>
  );
}
