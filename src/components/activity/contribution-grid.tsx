"use client";

/**
 * The ripple contribution grid (PLAN.md §4.2). Owner: ripple-grid.
 *
 * DOM: an ARIA grid, row-major (7 weekday rows × N week columns) so screen readers get real rows;
 * the wave computes its own distances from each cell's (col, row), never from DOM order.
 * Mobile (< 640 px) shows the last MOBILE_WEEKS columns with larger cells; older columns are
 * display:none in CSS, so there's no layout shift and no JS needed to lay it out.
 *
 * Motion: the wave (./wave.ts) animates only `transform` (cell) and `opacity` (highlight) with
 * compositor-driven WAAPI animations; the browser promotes layers for exactly their duration, so
 * there's no standing `will-change`.
 */

import {
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
} from "react";

import {
  cellsFor,
  describeDay,
  monthShort,
  type CalendarCell,
  type ContributionCalendar,
} from "@/lib/github/calendar";
import {
  isSeasonId,
  seasonVars,
  type SeasonId,
} from "@/lib/github/seasons";
import { profile } from "@/content/profile";
import { useAppEvent } from "@/lib/events";
import { motionQueries } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

import { ContributionTotal } from "./contribution-total";
import {
  createWaveRenderer,
  type WaveCell,
  type WaveRenderer,
  type WaveTiming,
} from "./wave";

const MOBILE_WEEKS = 20;
/** An off-screen check-in older than this doesn't play later: a late wave reads as random. */
const CHECKIN_TTL = 20_000;
const MOBILE_QUERY = "(max-width: 639.98px)";

/**
 * Wave timing (s). The front's thickness ≈ envelope / step cells, so envelopes stay short: a 420 ms
 * highlight lit ~19 cells at once and read as a flood, not a ripple. Lift and highlight peak together.
 */
const WAVE: WaveTiming = {
  step: 0.022,
  maxDelay: 0.7,
  lift: 1.28,
  liftUp: 0.1,
  liftDown: 0.3,
  hi: 0.9,
  hiDecay: 0.5,
  hiUp: 0.08,
  hiDown: 0.2,
};

const LEVEL_BG = [
  "bg-(--grid-0)",
  "bg-(--grid-1)",
  "bg-(--grid-2)",
  "bg-(--grid-3)",
  "bg-(--grid-4)",
] as const;

// ── ?season= preview (client only; the server renders the data's own season) ─────────────────
function subscribeUrl(cb: () => void) {
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
}
const getSeasonParam = () =>
  new URLSearchParams(window.location.search).get("season");
const getNoParam = () => null;

export function ContributionGrid({
  calendar,
  season,
}: {
  calendar: ContributionCalendar;
  season: SeasonId;
}) {
  const param = useSyncExternalStore(subscribeUrl, getSeasonParam, getNoParam);
  const activeSeason = isSeasonId(param) ? param : season;

  const { cells, cols } = useMemo(() => cellsFor(calendar), [calendar]);
  const today = cells.length - 1;
  const firstMobileCol = Math.max(0, cols - MOBILE_WEEKS);

  /** posIndex[col * 7 + row] → index into `cells`, or -1 for an empty slot. */
  const posIndex = useMemo(() => {
    const map = new Int32Array(cols * 7).fill(-1);
    cells.forEach((c, k) => (map[c.col * 7 + c.row] = k));
    return map;
  }, [cells, cols]);

  const rows = useMemo(() => {
    const out: (CalendarCell | null)[][] = Array.from({ length: 7 }, () =>
      Array(cols).fill(null),
    );
    for (const c of cells) out[c.row][c.col] = c;
    return out;
  }, [cells, cols]);

  /** Month label on the first column whose Sunday-row date is in a new month. */
  const months = useMemo(() => {
    const out: (string | null)[] = Array(cols).fill(null);
    let prev = "";
    for (let col = 0; col < cols; col++) {
      const first = rows.flatMap((r) => (r[col] ? [r[col]] : []))[0];
      if (!first) continue;
      const m = monthShort(first.date);
      if (m !== prev && first.date.slice(8) <= "07") out[col] = m;
      prev = m;
    }
    // Drop a label that would collide with the next one (a partial first month).
    for (let col = 0; col < cols; col++) {
      if (out[col] && out.slice(col + 1, col + 3).some(Boolean))
        out[col] = null;
    }
    return out;
  }, [rows, cols]);

  const captionId = useId();

  const wrapRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef = useRef<WaveCell[]>([]);
  const rendererRef = useRef<WaveRenderer | null>(null);
  const inViewRef = useRef(false);
  /** When an off-screen check-in happened (ms); it plays on scroll-in within CHECKIN_TTL. */
  const pendingCheckIn = useRef(0);
  /** Roving tab stop, kept imperatively: moving it must not re-render 370 cells. */
  const activeRef = useRef(today);
  const tipIndex = useRef(-1);

  const isMobile = () => window.matchMedia(MOBILE_QUERY).matches;

  /** Send a wave from cell `originK`. Event-handler only (never called during render). */
  function wave(originK: number) {
    let speed = 1;
    if (process.env.NODE_ENV === "development") {
      // Slow-motion review: ?wave-speed=0.1 (dev only; stripped from production builds).
      speed =
        Number(new URLSearchParams(window.location.search).get("wave-speed")) ||
        1;
    }
    rendererRef.current?.play(originK, {
      reduced: window.matchMedia(motionQueries.reduce).matches,
      minCol: isMobile() ? firstMobileCol : 0,
      speed,
    });
  }

  const playPendingCheckIn = useEffectEvent(() => wave(today));

  useEffect(() => {
    const grid = gridRef.current!;
    // Indexed by calendar index (data-i), not DOM order: the DOM is row-major, the calendar isn't.
    const nodes: WaveCell[] = [];
    for (const el of grid.querySelectorAll<HTMLElement>("[data-i]")) {
      const k = Number(el.dataset.i);
      const c = cells[k];
      nodes[k] = {
        el,
        col: c.col,
        row: c.row,
      };
    }
    nodesRef.current = nodes;
    const wrap = wrapRef.current!;
    const renderer = createWaveRenderer(
      {
        canvas: canvasRef.current!,
        levelProbes: () =>
          Array.from(wrap.querySelectorAll<HTMLElement>("[data-level-probe]")),
        hiProbe: () => wrap.querySelector<HTMLElement>("[data-hi-probe]"),
        levels: cells.map((c) => c.level),
        radius: 3,
      },
      nodes,
      WAVE,
    );
    rendererRef.current = renderer;

    // A check-in that happened off-screen (hero "Copy email") plays when the grid scrolls in.
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
        const pendingFor = performance.now() - pendingCheckIn.current;
        if (
          entry.isIntersecting &&
          pendingCheckIn.current &&
          pendingFor < CHECKIN_TTL
        ) {
          pendingCheckIn.current = 0;
          timer = window.setTimeout(() => playPendingCheckIn(), 150);
        }
      },
      { threshold: 0.6 },
    );
    io.observe(grid);
    const onDocPointerDown = (e: PointerEvent) => {
      if (!grid.contains(e.target as Node)) delete tipRef.current?.dataset.open;
    };
    document.addEventListener("pointerdown", onDocPointerDown);
    return () => {
      io.disconnect();
      document.removeEventListener("pointerdown", onDocPointerDown);
      window.clearTimeout(timer);
      // Also runs when hidden under <Activity mode="hidden">: no cell is left mid-lift.
      renderer.dispose();
      rendererRef.current = null;
    };
  }, [cells]);

  useAppEvent("grid:checkin", () => {
    if (inViewRef.current) wave(today);
    else pendingCheckIn.current = performance.now();
  });

  // ── tooltip (imperative: hovering must not re-render 371 cells) ──────────────────────────────
  const showTip = (k: number) => {
    const tip = tipRef.current;
    const wrap = wrapRef.current;
    const el = nodesRef.current[k]?.el;
    if (
      !tip ||
      !wrap ||
      !el ||
      (k === tipIndex.current && "open" in tip.dataset)
    )
      return;
    tipIndex.current = k;
    const c = cells[k];
    tip.textContent = describeDay(c.count, c.date);
    const x = el.offsetLeft + el.offsetWidth / 2;
    const half = tip.offsetWidth / 2;
    const clamped = Math.min(Math.max(x, half), wrap.clientWidth - half);
    tip.style.transform = `translate(${clamped - half}px, ${el.offsetTop - tip.offsetHeight - 8}px)`;
    tip.dataset.open = "";
  };
  const hideTip = () => {
    if (tipRef.current) delete tipRef.current.dataset.open;
  };

  const indexOf = (target: EventTarget | null) => {
    const el = (target as HTMLElement | null)?.closest<HTMLElement>("[data-i]");
    return el ? Number(el.dataset.i) : -1;
  };

  const setActive = (k: number) => {
    if (k === activeRef.current) return;
    const nodes = nodesRef.current;
    if (nodes[activeRef.current]) nodes[activeRef.current].el.tabIndex = -1;
    if (nodes[k]) nodes[k].el.tabIndex = 0;
    activeRef.current = k;
  };

  const focusCell = (k: number) => {
    setActive(k);
    nodesRef.current[k]?.el.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const k = indexOf(e.target);
    if (k < 0) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      wave(k);
      return;
    }
    const { col, row } = cells[k];
    const minCol = isMobile() ? firstMobileCol : 0;
    const at = (c: number, r: number) =>
      c >= minCol && c < cols && r >= 0 && r < 7 ? posIndex[c * 7 + r] : -1;
    let next = -1;
    switch (e.key) {
      case "ArrowRight":
        next = at(col + 1, row);
        break;
      case "ArrowLeft":
        next = at(col - 1, row);
        break;
      case "ArrowDown":
        next = at(col, row + 1);
        break;
      case "ArrowUp":
        next = at(col, row - 1);
        break;
      case "Home":
        next = e.ctrlKey
          ? cells.findIndex((c) => c.col >= minCol)
          : at(minCol, row);
        if (next < 0)
          next = cells.findIndex((c) => c.col >= minCol && c.row === row);
        break;
      case "End":
        next = e.ctrlKey ? today : cells.findLastIndex((c) => c.row === row);
        break;
      default:
        return;
    }
    e.preventDefault();
    if (next >= 0) focusCell(next);
  };

  return (
    <div
      ref={wrapRef}
      data-source={calendar.source}
      className="relative"
      style={
        {
          ...seasonVars(activeSeason),
          "--cols": cols,
          "--cols-m": MOBILE_WEEKS,
        } as CSSProperties
      }
    >
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <ContributionTotal total={calendar.total} />
        <a
          href={profile.github.text}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center font-mono text-sm text-fg-muted underline decoration-hairline underline-offset-4 transition-colors duration-(--dur-fast) hover:text-fg hover:decoration-fg"
        >
          {profile.github.text.replace(/^https:\/\//, "")}
        </a>
      </div>

      <div className="mt-10 sm:mt-12">
        {/* Month labels share the grid's column template; hidden on mobile with their columns. */}
        <div
          aria-hidden
          className="mb-2 grid grid-cols-[repeat(var(--cols),minmax(0,1fr))] gap-x-[3px] font-mono text-[11px] leading-none text-fg-faint max-sm:grid-cols-[repeat(var(--cols-m),minmax(0,1fr))]"
        >
          {months.map((m, col) => (
            <span
              key={col}
              className={cn(
                "overflow-visible whitespace-nowrap",
                col < firstMobileCol && "max-sm:hidden",
              )}
            >
              {m}
            </span>
          ))}
        </div>

        <div
          ref={gridRef}
          role="grid"
          aria-label="GitHub contributions, last 12 months"
          aria-describedby={captionId}
          className="grid gap-y-[3px] touch-manipulation select-none"
          onKeyDown={onKeyDown}
          onPointerDown={(e) => {
            // Mouse/pen: instant. Touch waits for the click, so scrolling over the grid with a
            // finger doesn't fire waves.
            const k = indexOf(e.target);
            if (k < 0 || e.pointerType === "touch") return;
            setActive(k);
            showTip(k);
            wave(k);
          }}
          onClick={(e) => {
            const k = indexOf(e.target);
            const native = e.nativeEvent as PointerEvent;
            if (k < 0 || native.pointerType !== "touch") return;
            setActive(k);
            showTip(k);
            wave(k);
          }}
          onPointerOver={(e) => {
            const k = indexOf(e.target);
            if (k >= 0) showTip(k);
          }}
          onPointerEnter={() =>
            rendererRef.current?.prepare(isMobile() ? firstMobileCol : 0)
          }
          onPointerLeave={(e) => {
            // Touch fires pointerleave on lift; a tapped tooltip stays until a tap elsewhere.
            if (e.pointerType !== "touch") hideTip();
          }}
          onFocus={(e) => {
            const k = indexOf(e.target);
            if (k >= 0) {
              setActive(k);
              showTip(k);
              rendererRef.current?.prepare(isMobile() ? firstMobileCol : 0);
            }
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null))
              hideTip();
          }}
        >
          {rows.map((row, r) => (
            <div
              key={r}
              role="row"
              className="grid grid-cols-[repeat(var(--cols),minmax(0,1fr))] gap-x-[3px] max-sm:grid-cols-[repeat(var(--cols-m),minmax(0,1fr))]"
            >
              {row.map((c, col) => {
                const old = col < firstMobileCol && "max-sm:hidden";
                if (!c)
                  return (
                    <div
                      key={col}
                      aria-hidden
                      className={cn("aspect-square", old)}
                    />
                  );
                const k = c.i;
                return (
                  <div
                    key={col}
                    role="gridcell"
                    data-i={k}
                    data-cell
                    tabIndex={k === today ? 0 : -1}
                    aria-label={
                      describeDay(c.count, c.date, true) +
                      (k === today ? " (today)" : "")
                    }
                    aria-current={k === today ? "date" : undefined}
                    // Kept bare on purpose: the wave writes `transform` here every frame, and each
                    // write restyles this element. The level colour (a color-mix var) and the hover
                    // ring live on the child, which a non-inherited transform change doesn't restyle.
                    className={cn(
                      "group relative aspect-square cursor-pointer rounded-[3px] outline-offset-1",
                      old,
                    )}
                  >
                    <span
                      className={cn(
                        "pointer-events-none absolute inset-0 rounded-[inherit] group-hover:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.4)]",
                        LEVEL_BG[c.level],
                        k === today &&
                          "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.28)]",
                      )}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 font-mono text-xs text-fg-faint">
          {/* Pointer-aware: one of the two is display:none, so assistive tech reads only the other. */}
          <p id={captionId}>
            <span className="[@media(hover:hover)_and_(pointer:fine)]:hidden">Tap a day to send a ripple.</span>
            <span className="hidden [@media(hover:hover)_and_(pointer:fine)]:inline">Click a day to send a ripple.</span>
          </p>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5" aria-hidden>
              Less
              {LEVEL_BG.map((bg) => (
                <span
                  key={bg}
                  data-level-probe
                  className={cn("size-[11px] rounded-[3px]", bg)}
                />
              ))}
              More
            </span>
          </div>
        </div>
      </div>

      {/* Wave overlay (./wave.ts): drawn only while a wave runs; the DOM grid is the picture. */}
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none invisible absolute top-0 left-0 z-[1]"
      />
      <span data-hi-probe aria-hidden className="hidden bg-(--grid-hi)" />
      <div
        ref={tipRef}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 z-10 rounded-md border border-hairline bg-surface-1 px-2 py-1 font-mono text-[11px] whitespace-nowrap text-fg opacity-0 transition-opacity duration-[125ms] ease-(--ease-out) data-open:opacity-100"
      />
    </div>
  );
}
