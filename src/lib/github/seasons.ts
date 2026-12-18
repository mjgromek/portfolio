/**
 * Seasonal palettes for the contribution grid (DESIGN.md: GitHub Halloween graph reference).
 * A season swaps only the five grid levels and the wave highlight; the rest of the site keeps Iris.
 * Pure and client-safe. The active season is derived from the calendar's last day (the data's
 * "today"), never from the clock, so server and client agree. `?season=<id>` previews one.
 * Owner: ripple-grid.
 */

import type { CSSProperties } from "react";

export type SeasonId =
  "default" | "halloween" | "winter" | "kingsday" | "birthday";

type Season = {
  /** Legend label, "winter palette". null = no label (the everyday palette). */
  label: string | null;
  /** Top-level colour; levels 1–3 are OKLCH mixes from --surface-2 towards it. null = site accent. */
  accent: string | null;
  /** Inclusive MM-DD windows. */
  windows: readonly (readonly [string, string])[];
};

// Source: CONTENT.md, Identity, "Birthday (month and day only)". Month and day only, by design:
// never add a year, and never render this as text (it only switches the palette).
const BIRTHDAY = "05-26";

export const seasons = {
  default: { label: null, accent: null, windows: [] },
  halloween: {
    label: "Halloween",
    accent: "oklch(0.74 0.17 55)",
    windows: [["10-25", "10-31"]],
  },
  winter: {
    label: "winter",
    accent: "oklch(0.86 0.08 225)",
    windows: [["12-01", "12-31"]],
  },
  kingsday: {
    label: "King's Day",
    accent: "oklch(0.7 0.19 45)",
    windows: [["04-27", "04-27"]],
  },
  birthday: {
    label: "birthday",
    accent: "oklch(0.85 0.13 85)",
    windows: [[BIRTHDAY, BIRTHDAY]],
  },
} as const satisfies Record<SeasonId, Season>;

/** Most specific first: a single-day season beats the month-long winter window. */
const PRIORITY: readonly SeasonId[] = [
  "birthday",
  "kingsday",
  "halloween",
  "winter",
];

/** The season for a YYYY-MM-DD date. */
export function seasonFor(date: string): SeasonId {
  const md = date.slice(5, 10);
  for (const id of PRIORITY) {
    if (seasons[id].windows.some(([from, to]) => md >= from && md <= to))
      return id;
  }
  return "default";
}

export function isSeasonId(v: string | null | undefined): v is SeasonId {
  return !!v && Object.hasOwn(seasons, v);
}

/** Legend text, e.g. "winter palette"; null for the everyday palette. */
export function seasonLabel(id: SeasonId): string | null {
  const { label } = seasons[id];
  return label ? `${label} palette` : null;
}

/**
 * Mixed in OKLAB, not OKLCH: from the faintly blue --surface-2 (hue ≈ 285) an OKLCH mix to an
 * orange (hue ≈ 55) rotates through magenta; OKLAB interpolates in a straight line.
 *
 * CSS custom properties for the grid wrapper: --grid-0…4 (levels) and --grid-hi (wave highlight).
 * The default season returns only --grid-hi; levels come from globals.css.
 */
export function seasonVars(id: SeasonId): CSSProperties {
  const accent: string = seasons[id].accent ?? "var(--accent)";
  const hi = `color-mix(in oklab, ${accent}, white 55%)`;
  if (id === "default") return { "--grid-hi": hi } as CSSProperties;
  return {
    "--grid-0": "var(--surface-2)",
    "--grid-1": `color-mix(in oklab, var(--surface-2), ${accent} 25%)`,
    "--grid-2": `color-mix(in oklab, var(--surface-2), ${accent} 50%)`,
    "--grid-3": `color-mix(in oklab, var(--surface-2), ${accent} 75%)`,
    "--grid-4": accent,
    "--grid-hi": hi,
  } as CSSProperties;
}
