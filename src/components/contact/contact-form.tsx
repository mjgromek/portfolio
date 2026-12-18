"use client";

/**
 * Adaptive contact form (PLAN.md §4.5). Fields reveal per intent; revealed fields fade in with a
 * small y offset and siblings move with a Motion layout (transform) animation. Submit label morphs
 * in a fixed-width grid cell. Values in hidden fields are unmounted, so they aren't submitted.
 */

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { track, type ContactIntent } from "@/lib/analytics";
import { checkIn } from "@/lib/events";
import { durMs, ease } from "@/lib/motion/tokens";
import { useReducedMotion } from "@/lib/motion/use-reduced-motion";
import { cn } from "@/lib/utils";

import { submitContact } from "./actions";
import { BookCall } from "./book-call";
import { CopyEmailButton } from "./copy-email-button";
import { IntentSlider } from "./intent-slider";
import { INTENT_META } from "./intent-meta";
import type { ContactInput } from "./schema";

type Errors = Partial<Record<keyof ContactInput, string>>;

function Field({
  label,
  hint,
  error,
  children,
  id,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  id: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="label-mono text-fg-muted">
        {label}
        {hint ? <span className="text-fg-faint"> · {hint}</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ContactForm() {
  const uid = useId();
  const reduced = useReducedMotion();
  const [intent, setIntent] = useState<ContactIntent>("hi");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sent" | "failed">("idle");
  const [pending, startTransition] = useTransition();
  const shownAt = useRef(0);
  const meta = INTENT_META[intent];

  useEffect(() => {
    if (!shownAt.current) shownAt.current = performance.now();
  }, []);

  const enter = reduced
    ? { duration: 0 }
    : { duration: durMs.base / 1000, ease: ease.out };
  const layoutT = reduced ? { duration: 0 } : { duration: durMs.base / 1000, ease: ease.out };

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || status === "sent") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    data.set("intent", intent);
    data.set("elapsed", String(Math.round(performance.now() - shownAt.current)));
    setErrors({});
    setStatus("idle");
    startTransition(async () => {
      let result;
      try {
        result = await submitContact(data);
      } catch {
        setStatus("failed");
        return;
      }
      if (result.ok) {
        setStatus("sent");
        form.reset();
        checkIn();
        track("contact_sent");
        track("contact_intent", { intent });
      } else if (result.error === "invalid") {
        setErrors(result.fields);
      } else {
        setStatus("failed");
      }
    });
  }

  const submitLabels = [
    ...(["hi", "internship", "full-time", "freelance"] as const).map((k) => ({
      key: k,
      text: INTENT_META[k].submit,
      active: status !== "sent" && k === intent,
    })),
    { key: "sent", text: "✓ Sent", active: status === "sent" },
  ];

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" aria-describedby={`${uid}-status`}>
      <IntentSlider value={intent} onChange={setIntent} id={`${uid}-intent`} />

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id={`${uid}-name`} label="Name" error={errors.name}>
          <Input
            id={`${uid}-name`}
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${uid}-name-error` : undefined}
          />
        </Field>
        <Field id={`${uid}-email`} label="Email" error={errors.email}>
          <Input
            id={`${uid}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${uid}-email-error` : undefined}
          />
        </Field>
      </div>

      <AnimatePresence initial={false} mode="popLayout">
        {meta.hasCompany ? (
          <motion.div
            key="company"
            layout="position"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.12 } }}
            transition={enter}
          >
            <Field id={`${uid}-company`} label="Company" hint="optional" error={errors.company}>
              <Input id={`${uid}-company`} name="company" autoComplete="organization" maxLength={120} />
            </Field>
          </motion.div>
        ) : null}
        {meta.hasTimeline ? (
          <motion.div
            key="timeline"
            layout="position"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.12 } }}
            transition={enter}
            className="flex flex-col gap-3"
          >
            <Field id={`${uid}-timeline`} label="Rough timeline" hint="optional" error={errors.timeline}>
              <Input
                id={`${uid}-timeline`}
                name="timeline"
                maxLength={120}
                placeholder="e.g. start in March, about 6 weeks"
              />
            </Field>
            <p className="text-sm text-fg-muted">
              Prefer a call? <BookCall warm>Book 15 min</BookCall>
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.div layout="position" transition={layoutT}>
        <Field id={`${uid}-message`} label="Message" error={errors.message}>
          <Textarea
            id={`${uid}-message`}
            name="message"
            required
            maxLength={5000}
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? `${uid}-message-error` : undefined}
          />
        </Field>
      </motion.div>

      {/* Honeypot: off-screen, out of the tab order and the accessibility tree. */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <motion.div layout="position" transition={layoutT} className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={pending} aria-disabled={pending} className="min-w-[13.5rem]">
          <span className="morph" aria-hidden="true">
            {submitLabels.map((l) => (
              <span key={l.key} data-active={l.active}>
                {l.text}
              </span>
            ))}
          </span>
          <span className="sr-only">{status === "sent" ? "Sent" : meta.submit}</span>
        </Button>

        <p
          id={`${uid}-status`}
          role="status"
          aria-live="polite"
          className={cn("min-h-6 text-sm", status === "failed" ? "text-danger" : "text-fg-muted")}
        >
          {status === "sent" ? "Thanks, I'll reply soon." : null}
          {status === "failed" ? "That didn't send. Your message is still here." : null}
        </p>
      </motion.div>

      {status === "failed" ? (
        <div className="flex flex-wrap items-center gap-3 rounded-card border border-hairline p-4">
          <p className="text-sm text-fg-muted">You can also email directly:</p>
          <CopyEmailButton />
        </div>
      ) : null}
    </form>
  );
}
