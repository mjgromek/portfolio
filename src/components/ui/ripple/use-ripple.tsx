"use client";

/**
 * useRipple (PLAN.md §4.3). Contract by the lead (Button consumes it); internals by ripple-grid.
 *
 *   const r = useRipple<HTMLButtonElement>({ disabled });
 *   <button ref={r.ref} {...r.handlers} className={rippleHostClasses}>…{r.layer}</button>
 *
 * - pointerdown (primary button): a circle centred on the pointer, diameter = 2 × the distance to
 *   the farthest corner, scale 0.1 → 1 with opacity 0.22 → 0 over 550 ms ease-out, then removed.
 * - Enter / Space: the same ripple from the centre.
 * - Colour is currentColor, so it reads on the white primary pill and the outline pill alike.
 * - The layer sits at z-index −1 inside the host's `isolate` stacking context: above the host's
 *   background, below its content; it clips to the host's radius on its own.
 * - Reduced motion: no ripple; a flat currentColor wash while pressed (colour change only).
 * - Ripples are WAAPI animations (compositor), appended imperatively: no React state, no re-render.
 */

import {
  useCallback,
  useRef,
  type DOMAttributes,
  type ReactNode,
  type RefCallback,
} from "react";

import { easeCss } from "@/lib/motion/tokens";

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

const DURATION = 550;
const PEAK = 0.22;
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

const layerClass =
  "pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] " +
  // Reduced-motion press: a flat wash, toggled by [data-pressed]; opacity only.
  "after:absolute after:inset-0 after:bg-current after:opacity-0 after:transition-opacity after:duration-(--dur-press) " +
  "data-pressed:after:opacity-[0.12]";

/** x, y in the host's layout pixels (unscaled). */
function spawn(host: HTMLElement, layer: HTMLElement, x: number, y: number) {
  const w = host.offsetWidth;
  const h = host.offsetHeight;
  const r = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  const dot = document.createElement("span");
  dot.style.cssText =
    `position:absolute;left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px;` +
    "border-radius:9999px;background:currentColor;opacity:0;transform:scale(0.1);pointer-events:none;";
  layer.appendChild(dot);
  const anim = dot.animate(
    [
      // Starts as a small disc under the pointer (visible on frame 1), never from nothing.
      { transform: "scale(0.1)", opacity: PEAK },
      { transform: "scale(1)", opacity: 0 },
    ],
    { duration: DURATION, easing: easeCss.out, fill: "forwards" },
  );
  const remove = () => dot.remove();
  anim.addEventListener("finish", remove, { once: true });
  anim.addEventListener("cancel", remove, { once: true });
}

/** Reduced motion: a flat wash while pressed, released on pointerup/cancel (or after a tap). */
function pressWash(layer: HTMLElement, untilRelease: boolean) {
  layer.dataset.pressed = "";
  const release = () => {
    delete layer.dataset.pressed;
    window.removeEventListener("pointerup", release);
    window.removeEventListener("pointercancel", release);
  };
  if (untilRelease) {
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
  } else {
    window.setTimeout(release, 160);
  }
}

export function useRipple<T extends HTMLElement>(
  options: RippleOptions = {},
): RippleBindings<T> {
  const { disabled = false } = options;
  const hostRef = useRef<T | null>(null);
  const layerRef = useRef<HTMLSpanElement | null>(null);

  const ref = useCallback<RefCallback<T>>((el) => {
    hostRef.current = el;
  }, []);
  const setLayer = useCallback((el: HTMLSpanElement | null) => {
    layerRef.current = el;
  }, []);

  const handlers: RippleBindings<T>["handlers"] = disabled
    ? {}
    : {
        onPointerDown(e) {
          const host = hostRef.current;
          const layer = layerRef.current;
          if (!host || !layer || e.button !== 0) return;
          if (window.matchMedia(REDUCED_QUERY).matches)
            return pressWash(layer, true);
          // The rect is post-transform (the host may already be pressed to 0.97): map back to layout px.
          const rect = host.getBoundingClientRect();
          const k = rect.width ? host.offsetWidth / rect.width : 1;
          spawn(
            host,
            layer,
            (e.clientX - rect.left) * k,
            (e.clientY - rect.top) * k,
          );
        },
        onKeyDown(e) {
          const host = hostRef.current;
          const layer = layerRef.current;
          if (
            !host ||
            !layer ||
            e.repeat ||
            (e.key !== "Enter" && e.key !== " ")
          )
            return;
          if (e.target !== e.currentTarget) return; // a key in a nested control isn't a press
          if (window.matchMedia(REDUCED_QUERY).matches)
            return pressWash(layer, false);
          spawn(host, layer, host.offsetWidth / 2, host.offsetHeight / 2);
        },
      };

  const layer = disabled ? null : (
    <span
      ref={setLayer}
      aria-hidden
      data-ripple-layer=""
      className={layerClass}
    />
  );

  return { ref, handlers, layer };
}
