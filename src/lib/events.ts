"use client";

/**
 * Tiny typed event bus: lets sections talk without importing each other.
 *   hero / ⌘K  ── openChat(prefill) ──▶ chat drawer (ai-contact)
 *   nav        ── openPalette() ─────▶ ⌘K palette (ai-contact)
 *   contact    ── copyEmail() ───────▶ clipboard + checkIn() ─▶ ripple grid wave (ripple-grid)
 *
 * Contract owned by the lead. Need a new event? Message the lead.
 */

import { useEffect, useEffectEvent } from "react";

import { track, type AnalyticsEvents } from "@/lib/analytics";
import { profile } from "@/content/profile";

export type AppEvents = {
  "chat:open": { prefill?: string; from: AnalyticsEvents["chat_opened"]["from"] };
  "palette:open": undefined;
  "email:copied": { from: AnalyticsEvents["email_copied"]["from"] };
  "grid:checkin": { origin: "today" };
};

type Handler<K extends keyof AppEvents> = (payload: AppEvents[K]) => void;

// Storage is untyped; emit/on are the typed boundary.
const listeners = new Map<keyof AppEvents, Set<(payload: unknown) => void>>();

export function emit<K extends keyof AppEvents>(type: K, payload: AppEvents[K]): void {
  const set = listeners.get(type);
  if (!set?.size) {
    if (process.env.NODE_ENV === "development") {
      console.info(`[events] "${type}" has no listener yet (its section isn't built).`);
    }
    return;
  }
  for (const handler of set) handler(payload);
}

export function on<K extends keyof AppEvents>(type: K, handler: Handler<K>): () => void {
  let set = listeners.get(type);
  if (!set) listeners.set(type, (set = new Set()));
  const h = handler as (payload: unknown) => void;
  set.add(h);
  return () => {
    set.delete(h);
  };
}

/** Subscribe for the component's lifetime. The handler always sees fresh props/state. */
export function useAppEvent<K extends keyof AppEvents>(type: K, handler: Handler<K>): void {
  const onEvent = useEffectEvent(handler);
  useEffect(() => on(type, (payload) => onEvent(payload)), [type]);
}

// ── actions ──────────────────────────────────────────────────────────────────

export function openChat(prefill?: string, from: AppEvents["chat:open"]["from"] = "hero"): void {
  track("chat_opened", { from });
  emit("chat:open", { prefill, from });
}

export function openPalette(): void {
  emit("palette:open", undefined);
}

/** Copies Michał's email, then celebrates with a check-in wave on the grid. Resolves false if the clipboard is blocked. */
export async function copyEmail(from: AppEvents["email:copied"]["from"] = "contact"): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(profile.email.text);
  } catch {
    return false;
  }
  track("email_copied", { from });
  emit("email:copied", { from });
  checkIn();
  return true;
}

/** Sends a ripple wave from today's cell in the contribution grid. */
export function checkIn(origin: "today" = "today"): void {
  emit("grid:checkin", { origin });
}
