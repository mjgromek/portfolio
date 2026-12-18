/**
 * Contact submission logic, free of Next and Resend imports so it is testable with a fake sender.
 * Never logs message content. Spam: honeypot + 3 s minimum + zod; bots get a neutral `ok`.
 */

import {
  contactSchema,
  INTENT_META,
  MIN_FILL_MS,
  normalise,
  type ContactInput,
  type ContactResult,
} from "@/components/contact/schema";

export type Mail = { to: string; replyTo: string; subject: string; text: string };
export type Sender = (mail: Mail) => Promise<void>;

/** Raw values as they arrive from the form (FormData entries or a JSON body). */
export type RawContact = Record<string, unknown>;

const str = (v: unknown) => (typeof v === "string" ? v : "");

export function subjectFor(input: ContactInput): string {
  // Strip control characters so a name can't inject headers.
  const name = input.name.replace(/[\r\n\u0000-\u001f]+/g, " ").trim();
  return `[${INTENT_META[input.intent].tag}] Message from ${name}`;
}

export function bodyFor(input: ContactInput): string {
  const lines = [`From: ${input.name} <${input.email}>`, `Intent: ${INTENT_META[input.intent].label}`];
  if (input.company) lines.push(`Company: ${input.company}`);
  if (input.timeline) lines.push(`Timeline: ${input.timeline}`);
  return `${lines.join("\n")}\n\n${input.message}`;
}

export type Mailer = { send: Sender; to: string };

/** `mailer` may be a factory so configuration is only checked after the bot checks pass. */
export async function handleContact(
  raw: RawContact,
  mailer: Mailer | (() => Mailer),
): Promise<ContactResult> {
  // Honeypot: any value means a bot. Pretend success.
  if (str(raw.website) !== "") return { ok: true };

  // Elapsed ms the form was visible, measured by the client's monotonic clock.
  const elapsed = Number(str(raw.elapsed));
  if (!Number.isFinite(elapsed) || elapsed < MIN_FILL_MS) return { ok: true };

  const parsed = contactSchema.safeParse({
    intent: str(raw.intent),
    name: str(raw.name),
    email: str(raw.email),
    message: str(raw.message),
    company: str(raw.company) || undefined,
    timeline: str(raw.timeline) || undefined,
  });
  if (!parsed.success) {
    const fields: Partial<Record<keyof ContactInput, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof ContactInput;
      fields[key] ??= issue.message;
    }
    return { ok: false, error: "invalid", fields };
  }

  const input = normalise(parsed.data);
  try {
    const { send, to } = typeof mailer === "function" ? mailer() : mailer;
    await send({ to, replyTo: input.email, subject: subjectFor(input), text: bodyFor(input) });
    return { ok: true };
  } catch {
    return { ok: false, error: "failed" };
  }
}
