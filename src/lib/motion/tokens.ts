/**
 * Motion tokens (DESIGN.md "Motion system"). The single source for easing and duration.
 * Mirrored as CSS variables in src/app/globals.css (--ease-*, --dur-*): keep both in sync.
 * No ad-hoc cubic-beziers anywhere else (CLAUDE.md).
 */

type Bezier = readonly [number, number, number, number];

export const ease = {
  /** Default for anything entering or responding. */
  out: [0.23, 1, 0.32, 1],
  /** Things moving on screen from A to B. */
  inOut: [0.77, 0, 0.175, 1],
  /** Sheets, the mobile menu, ⌘K. */
  drawer: [0.32, 0.72, 0, 1],
} as const satisfies Record<string, Bezier>;

export type EaseName = keyof typeof ease;

const toCss = ([a, b, c, d]: Bezier) => `cubic-bezier(${a}, ${b}, ${c}, ${d})`;

/** For CSS-in-JS, WAAPI and Motion's `ease` string form. */
export const easeCss: Record<EaseName, string> = {
  out: toCss(ease.out),
  inOut: toCss(ease.inOut),
  drawer: toCss(ease.drawer),
};

/** GSAP CustomEase names, registered in src/lib/motion/gsap.ts. Use as `ease: gsapEase.out`. */
export const gsapEase = {
  out: "ds.out",
  inOut: "ds.inOut",
  drawer: "ds.drawer",
} as const satisfies Record<EaseName, `ds.${EaseName}`>;

/** Durations in seconds (GSAP's unit). */
export const dur = {
  /** Press scale (0.97). */
  press: 0.12,
  /** Hover, tooltip, colour change. */
  fast: 0.18,
  /** Small enters and exits. */
  base: 0.24,
  /** Panels, dialogs, page fades. */
  panel: 0.4,
  /** Hero resolve, ripple wave total, case-study transition (budget 0.6–0.9). */
  signature: 0.75,
  /** First-visit intro only; nothing else may reach this. */
  intro: 1.2,
} as const;

export type DurName = keyof typeof dur;

/** Durations in milliseconds, for Motion, WAAPI and setTimeout. */
export const durMs = Object.fromEntries(
  Object.entries(dur).map(([k, v]) => [k, Math.round(v * 1000)]),
) as { readonly [K in DurName]: number };

/** Exits run at ~70% of the matching entry duration. */
export const exitFactor = 0.7;

/** Stagger children 30–60 ms apart; the whole stagger never exceeds ~400 ms. */
export const stagger = { step: 0.04, maxTotal: 0.4 } as const;

/** Scroll reveals move at most this far (px), plus opacity. Never big slides. */
export const reveal = { distance: 16 } as const;

/** Per-item stagger (s) for `count` items, so the total stays within `stagger.maxTotal`. */
export function staggerFor(count: number): number {
  if (count <= 1) return 0;
  return Math.min(stagger.step, stagger.maxTotal / (count - 1));
}
