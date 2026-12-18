"use client";

/**
 * Ripple wave renderer for the contribution grid (PLAN.md §4.2). Owner: ripple-grid.
 *
 * Canvas overlay. The DOM grid stays the static picture and the accessible ARIA grid; during a
 * wave a pointer-events:none <canvas> over it draws only the cells that are lifted or lit, from
 * one callback on the shared gsap.ticker (the same clock as Lenis). Per frame: no DOM writes and
 * no style recalc. Per wave: one geometry read and six colour reads.
 *
 * Why canvas (PLAN.md §4.2 fallback): every DOM renderer missed 60 fps under 4× CPU throttle:
 * - GSAP timeline, ~1,500 tweens: each read its start value from computed style mid-frame
 *   (style thrash; an interrupt stalled 1.4 s);
 * - one ticker writing inline transform/opacity: 50–230 ms of style recalc per frame;
 * - WAAPI per cell (~740 animations): staggered starts forced a style update and commit on
 *   nearly every frame (150–630 ms).
 *
 * Interrupts don't snap: every cell's scale and highlight are evaluated analytically from the
 * wave in flight, so a new wave starts from what is on screen; cells the new front hasn't reached
 * yet settle back to rest first.
 */

import { gsap } from "@/lib/motion/gsap";
import { dur, gsapEase } from "@/lib/motion/tokens";

export type WaveCell = { el: HTMLElement; col: number; row: number };

export type WaveTiming = {
  /** Delay per cell of distance (s). */
  step: number;
  /** The farthest cell starts by this (s); the step shrinks to fit rather than piling cells up. */
  maxDelay: number;
  lift: number;
  liftUp: number;
  liftDown: number;
  /** Highlight peak at the origin; it decays to hi × (1 − hiDecay) at the farthest cell. */
  hi: number;
  hiDecay: number;
  hiUp: number;
  hiDown: number;
};

export type WaveOptions = {
  /** Reduced motion: no wave and no scale; only the origin cell brightens and fades. */
  reduced?: boolean;
  /** Only cells with col >= minCol take part (mobile shows the last ~20 weeks). */
  minCol?: number;
  /** Playback rate (dev slow-motion review). */
  speed?: number;
};

export type WaveRenderer = {
  play(origin: number, options?: WaveOptions): void;
  /** Warm the overlay (allocation, geometry, colours) before the first wave. */
  prepare(minCol?: number): void;
  /** Stop and clear the overlay. */
  dispose(): void;
};

export type WaveSurface = {
  canvas: HTMLCanvasElement;
  /** Level colours 0–4 and the highlight are read from these elements' computed background. */
  levelProbes: () => HTMLElement[];
  hiProbe: () => HTMLElement | null;
  /** Level (0–4) of each cell, same indexing as `cells`. */
  levels: readonly number[];
  radius: number;
};

/** An interrupted cell eases back to rest over at most this long before the new front arrives. */
const SETTLE = dur.fast;

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

export function createWaveRenderer(
  surface: WaveSurface,
  cells: WaveCell[],
  timing: WaveTiming,
): WaveRenderer {
  const { canvas, levels, radius } = surface;
  const n = cells.length;
  const ctx = canvas.getContext("2d");
  const s0 = new Float32Array(n).fill(1);
  const a0 = new Float32Array(n);
  const delay = new Float32Array(n);
  const peak = new Float32Array(n);
  const inWave = new Uint8Array(n);
  // Cell boxes relative to the canvas (CSS px), read once per wave.
  const x = new Float32Array(n);
  const y = new Float32Array(n);
  const w = new Float32Array(n);
  const easeOut = gsap.parseEase(gsapEase.out);
  const easeInOut = gsap.parseEase(gsapEase.inOut);

  let colors: string[] = [];
  let hiColor = "#fff";
  let start = 0;
  let speed = 1;
  let lift = timing.lift;
  let hiUp = timing.hiUp;
  let hiDown = timing.hiDown;
  let end = 0;
  let running = false;

  /** Scale and highlight opacity of cell i at wave time t (s). */
  function valueAt(i: number, t: number): [number, number] {
    if (!running || !inWave[i]) return [1, 0];
    const local = t - delay[i];
    if (local < 0) {
      const p = easeOut(clamp01(t / Math.min(delay[i], SETTLE)));
      return [s0[i] + (1 - s0[i]) * p, a0[i] * (1 - p)];
    }
    const sb = delay[i] > 0 ? 1 : s0[i];
    const ab = delay[i] > 0 ? 0 : a0[i];
    const { liftUp, liftDown } = timing;
    const s =
      local < liftUp
        ? sb + (lift - sb) * easeOut(local / liftUp)
        : local < liftUp + liftDown
          ? lift - (lift - 1) * easeInOut((local - liftUp) / liftDown)
          : 1;
    const a =
      local < hiUp
        ? ab + (peak[i] - ab) * easeOut(local / hiUp)
        : local < hiUp + hiDown
          ? peak[i] * (1 - easeOut((local - hiUp) / hiDown))
          : 0;
    return [s, a];
  }

  const waveTime = () => (gsap.ticker.time - start) * speed;

  function draw() {
    if (!ctx) return;
    const t = waveTime();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < n; i++) {
      if (!inWave[i]) continue;
      const [s, a] = valueAt(i, t);
      if (s === 1 && a < 0.002) continue; // at rest: the DOM cell shows through
      const size = w[i] * s;
      const cx = x[i] + w[i] / 2;
      const cy = y[i] + w[i] / 2;
      ctx.beginPath();
      ctx.roundRect(cx - size / 2, cy - size / 2, size, size, radius * s);
      ctx.globalAlpha = 1;
      ctx.fillStyle = colors[levels[i]] ?? colors[0];
      ctx.fill();
      if (a >= 0.002) {
        ctx.globalAlpha = a;
        ctx.fillStyle = hiColor;
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (t >= end) stop();
  }

  function stop() {
    if (!running) return;
    running = false;
    gsap.ticker.remove(draw);
    window.removeEventListener("resize", stop);
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    delete canvas.dataset.waving;
  }

  /**
   * Allocate and place the (transparent) canvas ahead of the first click, e.g. on pointerenter:
   * the first backing-store allocation and paint cost ~80 ms under 4× throttle.
   */
  let preparedFor = -1;
  function prepare(minCol = 0) {
    if (running || preparedFor === minCol || !ctx) return;
    readColors();
    if (!measure(minCol)) return;
    preparedFor = minCol;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.style.visibility = "visible";
  }
  const unprepare = () => {
    preparedFor = -1;
  };

  /** Size the canvas over the grid (plus room for the lift) and read the visible cells' boxes. */
  function measure(minCol: number): boolean {
    const parent = canvas.offsetParent as HTMLElement | null;
    if (!parent) return false;
    const pr = parent.getBoundingClientRect();
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    for (let i = 0; i < n; i++) {
      if (cells[i].col < minCol) continue;
      const r = cells[i].el.getBoundingClientRect();
      if (r.width === 0) continue;
      x[i] = r.left - pr.left;
      y[i] = r.top - pr.top;
      w[i] = r.width;
      left = Math.min(left, x[i]);
      top = Math.min(top, y[i]);
      right = Math.max(right, x[i] + r.width);
      bottom = Math.max(bottom, y[i] + r.height);
    }
    if (!Number.isFinite(left)) return false;
    const pad = Math.ceil(((timing.lift - 1) / 2) * 16) + 2;
    const ox = left - pad;
    const oy = top - pad;
    const cw = right - left + pad * 2;
    const ch = bottom - top + pad * 2;
    for (let i = 0; i < n; i++) {
      x[i] -= ox;
      y[i] -= oy;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.transform = `translate(${ox}px, ${oy}px)`;
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${ch}px`;
    const bw = Math.round(cw * dpr);
    const bh = Math.round(ch * dpr);
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
  }

  function readColors() {
    colors = surface
      .levelProbes()
      .map((el) => getComputedStyle(el).backgroundColor);
    const hi = surface.hiProbe();
    if (hi) hiColor = getComputedStyle(hi).backgroundColor;
  }

  function play(
    origin: number,
    { reduced = false, minCol = 0, speed: rate = 1 }: WaveOptions = {},
  ) {
    const o = cells[origin];
    if (!o || !ctx) return;

    // Interrupt: every cell starts from what it shows right now.
    const t = running ? waveTime() : 0;
    for (let i = 0; i < n; i++) {
      const [s, a] = valueAt(i, t);
      s0[i] = s;
      a0[i] = a;
    }
    if (!running) {
      readColors(); // six reads; keeps ?season= previews current
      // Boxes are relative to the wrapper, so a prepare() before this click is still valid
      // (resize invalidates it).
      if (preparedFor !== minCol) {
        if (!measure(minCol)) return;
        preparedFor = minCol;
      }
    }

    speed = rate;
    lift = reduced ? 1 : timing.lift;
    hiUp = reduced ? dur.fast : timing.hiUp;
    hiDown = reduced ? dur.panel : timing.hiDown;

    let maxDist = 1;
    for (let i = 0; i < n; i++) {
      const c = cells[i];
      const moving = s0[i] !== 1 || a0[i] !== 0;
      inWave[i] = Number((reduced ? i === origin : c.col >= minCol) || moving);
      if (inWave[i])
        maxDist = Math.max(maxDist, Math.hypot(c.col - o.col, c.row - o.row));
    }
    const step = Math.min(timing.step, timing.maxDelay / maxDist);
    let lastDelay = 0;
    for (let i = 0; i < n; i++) {
      if (!inWave[i]) continue;
      const c = cells[i];
      const d = Math.hypot(c.col - o.col, c.row - o.row);
      delay[i] = reduced ? 0 : d * step;
      peak[i] = reduced
        ? i === origin
          ? timing.hi
          : 0
        : timing.hi * (1 - (timing.hiDecay * d) / maxDist);
      lastDelay = Math.max(lastDelay, delay[i]);
    }
    end = lastDelay + Math.max(timing.liftUp + timing.liftDown, hiUp + hiDown);

    start = gsap.ticker.time;
    if (!running) {
      running = true;
      canvas.style.visibility = "visible";
      canvas.dataset.waving = "";
      window.addEventListener("resize", stop);
      gsap.ticker.add(draw);
    }
    draw();
  }

  window.addEventListener("resize", unprepare);
  return {
    play,
    prepare,
    dispose() {
      stop();
      window.removeEventListener("resize", unprepare);
      canvas.style.visibility = "hidden";
      preparedFor = -1;
    },
  };
}
