/**
 * Per-intent labels and fields for the contact form. Zod-free on purpose: the client form and
 * slider import this, and importing it from ./schema pulled all of zod into the first-load bundle.
 * The server-side validation stays in ./schema.
 */

import type { ContactIntent } from "@/lib/analytics";

export const INTENT_META: Record<
  ContactIntent,
  { label: string; submit: string; tag: string; hasCompany: boolean; hasTimeline: boolean }
> = {
  hi: { label: "Just saying hi", submit: "Say hi", tag: "Hi", hasCompany: false, hasTimeline: false },
  internship: {
    label: "Internship",
    submit: "Send internship note",
    tag: "Internship",
    hasCompany: true,
    hasTimeline: false,
  },
  "full-time": {
    label: "Full-time role",
    submit: "Send role details",
    tag: "Full-time",
    hasCompany: true,
    hasTimeline: false,
  },
  freelance: {
    label: "Freelance project",
    submit: "Send project brief",
    tag: "Freelance",
    hasCompany: false,
    hasTimeline: true,
  },
};
