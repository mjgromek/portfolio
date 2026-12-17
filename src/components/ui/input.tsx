import * as React from "react"
import { cn } from "cn"

/*
 * Input (shadcn), restyled. 16 px text below md so iOS doesn't zoom on focus.
 * Only colour/border transitions: no motion on keyboard-driven focus.
 */
export const fieldClasses =
  "w-full min-w-0 rounded-xl border border-strong bg-surface-1 px-3.5 text-base text-fg transition-[border-color,box-shadow] duration-(--dur-fast) ease-(--ease-out) outline-none placeholder:text-fg-faint focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/20 md:text-sm"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn("h-11", fieldClasses, className)}
      {...props}
    />
  )
}

export { Input }
