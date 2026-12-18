/**
 * Contact payload schema, shared by the form (client hints) and the server (the real check).
 * PLAN.md §4.5. No "use client" and no server-only imports: safe on both sides.
 */

import { z } from "zod";

import { CONTACT_INTENTS } from "@/lib/analytics";

import { INTENT_META } from "./intent-meta";

export { INTENT_META };

/** Submissions faster than this are rejected as bots (PLAN.md §4.5). */
export const MIN_FILL_MS = 3000;

const trimmed = (max: number) => z.string().trim().max(max);

export const contactSchema = z.object({
  intent: z.enum(CONTACT_INTENTS),
  name: trimmed(100).min(1, "Add your name"),
  email: trimmed(254).pipe(z.email("That email doesn't look right")),
  message: trimmed(5000).min(1, "Write a message"),
  company: trimmed(120).optional(),
  timeline: trimmed(120).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;

/** What the server returns. Bots get the same `ok` as people (nothing to learn). */
export type ContactResult =
  | { ok: true }
  | { ok: false; error: "invalid"; fields: Partial<Record<keyof ContactInput, string>> }
  | { ok: false; error: "failed" };

/** Strips values of fields the chosen intent doesn't show ("values in hidden fields aren't submitted"). */
export function normalise(input: ContactInput): ContactInput {
  const meta = INTENT_META[input.intent];
  return {
    ...input,
    company: meta.hasCompany && input.company ? input.company : undefined,
    timeline: meta.hasTimeline && input.timeline ? input.timeline : undefined,
  };
}
