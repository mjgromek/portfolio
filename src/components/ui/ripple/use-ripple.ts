"use client";

/**
 * useRipple: CONTRACT STUB written by the lead on Day 1. Internals belong to ripple-grid (PLAN.md §4.3).
 *
 * The signature is fixed (Button depends on it); the body is a no-op until ripple-grid implements it:
 * - pointerdown: a circle at the pointer, diameter = 2 × distance to the farthest corner,
 *   scale 0 → 1 and opacity 0.22 → 0 over ~550 ms ease-out, colour currentColor, clipped by the host radius
 * - keyboard activation (Enter/Space): ripple from the centre
 * - reduced motion: no ripple
 * The host element is already `relative isolate overflow-hidden` (Button does this).
 */

import type { DOMAttributes, ReactNode, RefCallback } from "react";

export type RippleOptions = {
  /** Skip the ripple entirely (e.g. ghost buttons, disabled state). */
  disabled?: boolean;
};

export type RippleBindings<T extends HTMLElement> = {
  /** Attach to the host element. */
  ref: RefCallback<T>;
  /** Spread onto the host element. */
  handlers: Pick<DOMAttributes<T>, "onPointerDown" | "onKeyDown">;
  /** Render as the host's last child: the clip layer the ripples live in. */
  layer: ReactNode;
};

const noopRef = () => {};
const noHandlers = {};

export function useRipple<T extends HTMLElement>(options: RippleOptions = {}): RippleBindings<T> {
  void options;
  return { ref: noopRef, handlers: noHandlers, layer: null };
}
