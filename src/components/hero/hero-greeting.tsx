"use client";

/**
 * Hero chat greeting (Michał, 2026-12-18): a message from "mjgromek" that types for 2 s after the page
 * opens, then greets the visitor by their local time of day. Copy is approved in CONTENT.md.
 * - Layout never shifts: the bubble holds its space from the first paint (opacity only), and the
 *   time-dependent opening sits on its own line so it can't re-wrap the message.
 * - Starts after the first-visit intro leaves. The typing dots run only for those 2 s, never loop after.
 * - Reduced motion: no typing, the message is there at once.
 * - The whole message links to Contact ("say hi below").
 */

import { CheckCheck } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { afterIntro } from "@/components/preloader/intro-gate";
import { profile } from "@/content/profile";
import { cn } from "@/lib/utils";

import "./hero-greeting.css";

const TYPING_MS = 2000;
const AFTER_INTRO_MS = 250;

function opening(hour: number) {
  const g = profile.greeting;
  if (hour >= 5 && hour < 12) return g.morning;
  if (hour >= 12 && hour < 18) return g.afternoon;
  return g.evening;
}

export function HeroGreeting({ className }: { className?: string }) {
  const [phase, setPhase] = useState<"idle" | "typing" | "sent">("idle");
  const [stamp, setStamp] = useState<{ hello: string; time: string } | null>(null);
  const photo = profile.photo && "src" in profile.photo ? profile.photo : null;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = 0;
    const off = afterIntro((waited) => {
      timer = window.setTimeout(
        () => {
          const now = new Date();
          setStamp({
            hello: opening(now.getHours()),
            time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          });
          if (reduce) {
            setPhase("sent");
            return;
          }
          setPhase("typing");
          timer = window.setTimeout(() => setPhase("sent"), TYPING_MS);
        },
        waited && !reduce ? AFTER_INTRO_MS : 0,
      );
    });
    return () => {
      off();
      window.clearTimeout(timer);
    };
  }, []);

  const sent = phase === "sent";

  return (
    <a
      href="#contact"
      className={cn("group/greet flex max-w-[26rem] items-start gap-3 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent", className)}
    >
      {photo ? (
        <Image
          src={photo.src}
          alt=""
          width={80}
          height={80}
          sizes="40px"
          className="size-10 shrink-0 rounded-full object-cover ring-1 ring-white/10"
        />
      ) : null}
      <span className="relative grid min-w-0 flex-1">
        {/* Typing indicator: sits over the start of the reserved bubble. */}
        <span
          aria-hidden
          className={cn(
            "col-start-1 row-start-1 inline-flex h-11 w-[4.5rem] origin-top-left items-center justify-center gap-1 self-start rounded-2xl rounded-tl-md border border-hairline bg-surface-2 transition-[opacity,scale] duration-(--dur-fast) ease-(--ease-out)",
            phase === "typing" ? "scale-100 opacity-100" : "scale-95 opacity-0",
          )}
        >
          {phase === "typing"
            ? [0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="greet-dot size-1.5 rounded-full bg-fg-muted"
                  style={{ animationDelay: `${i * 160}ms` }}
                />
              ))
            : null}
        </span>
        {/* The message: always in the DOM (screen readers read it), shown when sent. */}
        <span
          className={cn(
            "col-start-1 row-start-1 block origin-top-left rounded-2xl rounded-tl-md border border-hairline bg-surface-2 px-4 pt-2.5 pb-2 transition-[opacity,translate,scale,border-color] duration-(--dur-panel) ease-(--ease-out) group-hover/greet:border-white/[0.16]",
            sent ? "translate-y-0 scale-100 opacity-100" : "translate-y-1 scale-[0.98] opacity-0",
          )}
        >
          <span className="block text-xs font-medium text-accent">{profile.greeting.sender}</span>
          <span className="mt-1 block text-[15px] leading-snug text-fg">
            <span className="block min-h-[1lh]">{stamp?.hello}</span>
            <span className="block text-fg-muted">{profile.greeting.message}</span>
          </span>
          <span aria-hidden className="mt-1 flex items-center justify-end gap-1 font-mono text-[11px] text-fg-muted tabular-nums">
            {stamp?.time}
            <CheckCheck className="size-3.5 text-accent" strokeWidth={2} />
          </span>
        </span>
      </span>
    </a>
  );
}
