/**
 * Contribution calendar model: shared by the server fetcher (contributions.ts) and the client grid.
 * Pure and client-safe (no server-only imports, no clock reads). Owner: ripple-grid.
 *
 * The calendar is stored flat and compact (it crosses the RSC boundary as props):
 *   day i sits at column floor((i + startWeekday) / 7), row (i + startWeekday) % 7.
 * Rows are weekdays (0 = Sunday, GitHub's layout); the DOM is column-major (week by week).
 */

export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export type ContributionCalendar = {
  login: string;
  /** "N contributions in the last year", as GitHub reports it. */
  total: number;
  /** First day in the calendar, YYYY-MM-DD (UTC calendar date). */
  start: string;
  /** Weekday of `start`, 0 = Sunday. */
  startWeekday: number;
  /** Contributions per day, consecutive from `start`. The last entry is "today". */
  counts: number[];
  /** GitHub's quartile level per day (0 = none … 4 = fourth quartile). */
  levels: ContributionLevel[];
  source: "api" | "snapshot";
};

export type CalendarCell = {
  /** Index into counts/levels. */
  i: number;
  col: number;
  row: number;
  date: string;
  count: number;
  level: ContributionLevel;
};

const DAY_MS = 86_400_000;

/** Date string for day `i` of the calendar (pure UTC arithmetic, no clock read). */
export function dateAt(
  cal: Pick<ContributionCalendar, "start">,
  i: number,
): string {
  return new Date(Date.parse(`${cal.start}T00:00:00Z`) + i * DAY_MS)
    .toISOString()
    .slice(0, 10);
}

/** The last day in the calendar: GitHub's "today" when the data was fetched. */
export function lastDate(
  cal: Pick<ContributionCalendar, "start" | "counts">,
): string {
  return dateAt(cal, cal.counts.length - 1);
}

/**
 * Cells of the last `weeks` columns (all of them when omitted), with columns renumbered from 0.
 * Returned in calendar order (week by week, Sunday first); the grid renders them row by row.
 */
export function cellsFor(
  cal: ContributionCalendar,
  weeks?: number,
): { cells: CalendarCell[]; cols: number } {
  const n = cal.counts.length;
  const totalCols = Math.ceil((n + cal.startWeekday) / 7);
  const firstCol = weeks ? Math.max(0, totalCols - weeks) : 0;
  const cells: CalendarCell[] = [];
  for (let i = 0; i < n; i++) {
    const pos = i + cal.startWeekday;
    const col = Math.floor(pos / 7);
    if (col < firstCol) continue;
    cells.push({
      i,
      col: col - firstCol,
      row: pos % 7,
      date: dateAt(cal, i),
      count: cal.counts[i],
      level: cal.levels[i],
    });
  }
  return { cells, cols: totalCols - firstCol };
}

const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTH = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** "Tue 4 Mar", or "Tue 4 Mar 2026" with the year (deterministic and locale-free, so server and client agree). */
export function formatDay(date: string, withYear = false): string {
  const d = new Date(`${date}T00:00:00Z`);
  const day = `${WEEKDAY[d.getUTCDay()]} ${d.getUTCDate()} ${MONTH[d.getUTCMonth()]}`;
  return withYear ? `${day} ${d.getUTCFullYear()}` : day;
}

/**
 * "12 contributions · Tue 4 Mar", "1 contribution · …", "No contributions · …".
 * Pass withYear for accessible names: the calendar spans two of the same month.
 */
export function describeDay(
  count: number,
  date: string,
  withYear = false,
): string {
  const what =
    count === 0
      ? "No contributions"
      : `${count} contribution${count === 1 ? "" : "s"}`;
  return `${what} · ${formatDay(date, withYear)}`;
}

export function monthShort(date: string): string {
  return MONTH[new Date(`${date}T00:00:00Z`).getUTCMonth()];
}
