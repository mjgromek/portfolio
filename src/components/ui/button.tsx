"use client";

/**
 * Button: shared CONTRACT (lead). Pill CTAs per DESIGN.md.
 *   variant  primary (white pill) · outline (hairline pill) · ghost (text-level, no ripple)
 *   size     sm · md · lg
 *   asChild  render the child (<Link>, <a>) with button styling (Radix Slot)
 *   ripple   pointer/keyboard ripple from ripple-grid's useRipple (default true)
 * Press: scale 0.97 over 120 ms. Hover only on (hover: hover) and (pointer: fine).
 * Need a new variant or prop? Message the lead.
 */

import { Slot } from "radix-ui";
import type * as React from "react";

import { useRipple } from "@/components/ui/ripple/use-ripple";
import { composeRefs } from "@/lib/utils";

import { buttonClasses, type ButtonSize, type ButtonVariant } from "./button-classes";

export { buttonClasses, type ButtonSize, type ButtonVariant } from "./button-classes";

export type ButtonProps = React.ComponentPropsWithRef<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  asChild?: boolean;
  ripple?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  asChild = false,
  ripple = true,
  className,
  children,
  ref,
  onPointerDown,
  onKeyDown,
  ...props
}: ButtonProps) {
  const rippleOn = ripple && variant !== "ghost";
  const r = useRipple<HTMLButtonElement>({ disabled: !rippleOn });
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      ref={composeRefs(ref, r.ref)}
      data-slot="button"
      data-variant={variant}
      className={buttonClasses({ variant, size, className })}
      onPointerDown={(e: React.PointerEvent<HTMLButtonElement>) => {
        onPointerDown?.(e);
        if (rippleOn) r.handlers.onPointerDown?.(e);
      }}
      onKeyDown={(e: React.KeyboardEvent<HTMLButtonElement>) => {
        onKeyDown?.(e);
        if (rippleOn) r.handlers.onKeyDown?.(e);
      }}
      {...(asChild ? {} : { type: props.type ?? "button" })}
      {...props}
    >
      {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : children}
      {rippleOn ? r.layer : null}
    </Comp>
  );
}
