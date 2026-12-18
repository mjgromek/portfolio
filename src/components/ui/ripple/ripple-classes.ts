/**
 * Classes for a non-Button ripple host (project cards, contact tiles). Server-safe (no
 * "use client"), so server components can style the host and a client child can attach useRipple.
 * Owner: ripple-grid. Button already includes the equivalent in buttonClasses.
 *
 *   relative isolate   the ripple layer sits between the host's background and its content
 *   press scale 0.97   120 ms (--dur-press), motion-safe only; reduced motion gets a colour press
 */
export const rippleHostClasses =
  "relative isolate transition-transform duration-(--dur-fast) ease-(--ease-out) motion-safe:active:scale-[0.97] motion-safe:active:duration-(--dur-press)";
