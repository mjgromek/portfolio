"use server";

import { handleContact } from "@/app/api/contact/handle";
import { resendSender } from "@/app/api/contact/resend";

import type { ContactResult } from "./schema";

/** Server Action behind the contact form. All validation is repeated here; the client's is only a hint. */
export async function submitContact(formData: FormData): Promise<ContactResult> {
  const raw = Object.fromEntries(formData.entries());
  let mailer;
  try {
    mailer = resendSender();
  } catch {
    return { ok: false, error: "failed" };
  }
  return handleContact(raw, mailer);
}
