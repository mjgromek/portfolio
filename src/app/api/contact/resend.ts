import "server-only";

import { Resend } from "resend";

import type { Sender } from "./handle";

// TODO(michal): swap for a domain-verified sender when the domain is set up (Day 3).
const FROM = "Portfolio contact <onboarding@resend.dev>";

/** Real sender. Needs RESEND_API_KEY and CONTACT_TO_EMAIL; throws (caught upstream) when unset. */
export function resendSender(): { send: Sender; to: string } {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!key || !to) throw new Error("contact mail not configured");
  const resend = new Resend(key);
  return {
    to,
    send: async (mail) => {
      const { error } = await resend.emails.send({
        from: FROM,
        to: mail.to,
        replyTo: mail.replyTo,
        subject: mail.subject,
        text: mail.text,
      });
      if (error) throw new Error("send failed");
    },
  };
}
