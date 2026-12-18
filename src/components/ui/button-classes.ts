/**
 * Button class builder: server-safe (no "use client"), so server components can style a <Link>
 * as a button: <Link className={buttonClasses({ variant: "primary" })}>. Part of the Button contract (lead).
 */

import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "group/button relative isolate inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full font-medium whitespace-nowrap select-none " +
  "transition-[transform,background-color,border-color,color] duration-(--dur-fast) ease-(--ease-out) " +
  "motion-safe:active:scale-[0.97] motion-safe:active:duration-(--dur-press) " +
  "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 " +
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent " +
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-fg text-bg [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white",
  outline:
    "border border-strong text-fg [@media(hover:hover)_and_(pointer:fine)]:hover:border-[rgb(255_255_255/0.28)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-1",
  ghost:
    "text-fg-muted [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-1 [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-[15px]",
  lg: "h-12 px-6 text-base",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}
