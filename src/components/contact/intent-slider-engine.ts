/**
 * Imperative engine for the contact intent slider (PLAN.md §4.5).
 *
 * One rAF loop owns the thumb spring, the canvas dot lattice and the top-stop arrival burst. It
 * sleeps whenever nothing is moving, and is paused off-screen and in hidden tabs. Nothing loops in
 * the viewer's peripheral vision: the ambient twinkle only runs while the control is hovered,
 * focused or dragged, and settles about 1.5 s after that ends.
 *
 * Colour: the accent shifts only in lightness and chroma by stop, never in hue.
 */

export const THUMB_W = 16;
const PITCH = 3.5;
const DOT = 1.5;
const PAD = 40; // canvas bleed around the track, for the burst
const RADIUS = 8;
const HOLD_MS = 900; // twinkle keeps going this long after the last interaction signal
const MAX_SPARKS = 56;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const frac = (n: number) => n - Math.floor(n);

/** #rrggbb to OKLCH, enough for reading the accent token. */
function hexToOklch(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [0.68, 0.14, 285];
  const n = parseInt(m[1], 16);
  const lin = (v: number) => {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const r = lin((n >> 16) & 255);
  const g = lin((n >> 8) & 255);
  const b = lin(n & 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const mm = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * mm - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * mm + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * mm - 0.808675766 * s;
  return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180) / Math.PI + (Math.atan2(B, A) < 0 ? 360 : 0)];
}

type Spark = { a: number; speed: number; size: number; life: number; born: number };

export type SliderEngine = {
  /** Rest the thumb on a stop (spring unless reduced motion). */
  setStop(index: number, animate?: boolean): void;
  beginDrag(clientX: number): void;
  dragTo(clientX: number): void;
  endDrag(index: number): void;
  /** Hover, focus or drag signal: starts the twinkle. `hold` keeps it going until `release`. */
  excite(): void;
  release(): void;
  burst(): void;
  setPaused(paused: boolean): void;
  resize(): void;
  destroy(): void;
};

export function createSliderEngine(opts: {
  track: HTMLElement;
  canvas: HTMLCanvasElement;
  thumb: HTMLElement;
  stops: number;
  initial: number;
  reduced: boolean;
}): SliderEngine {
  const { track, canvas, thumb, stops, reduced } = opts;
  const ctx = canvas.getContext("2d");
  const accent = hexToOklch(getComputedStyle(track).getPropertyValue("--accent") || "#8b8bff");

  let W = 0;
  let H = 0;
  let dpr = 1;
  let hashes: Float32Array = new Float32Array(0);
  let cols = 0;
  let rows = 0;
  let ox = 0;
  let oy = 0;

  let index = opts.initial;
  let x = 0;
  let v = 0;
  let target = 0;
  let dragging = false;
  let amp = 0;
  let excited = false;
  let holdTimer: number | undefined;
  let paused = false;
  let raf = 0;
  let last = 0;
  let flashAt = -1;
  let ringsAt = -1;
  let sparks: Spark[] = [];
  let ready = false;

  const stopX = (i: number) => THUMB_W / 2 + (i / (stops - 1)) * (W - THUMB_W);
  const sFrac = () => clamp(((x - THUMB_W / 2) / Math.max(1, W - THUMB_W)) * (stops - 1), 0, stops - 1);

  function color(l: number, c: number, a = 1) {
    return `oklch(${clamp(l, 0, 1).toFixed(3)} ${Math.max(0, c).toFixed(3)} ${accent[2].toFixed(1)} / ${a})`;
  }

  function measure() {
    const r = track.getBoundingClientRect();
    W = track.offsetWidth || r.width;
    H = track.offsetHeight || r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round((W + PAD * 2) * dpr);
    canvas.height = Math.round((H + PAD * 2) * dpr);
    cols = Math.max(1, Math.floor((W - 2) / PITCH) + 1);
    rows = Math.max(1, Math.floor((H - 2) / PITCH) + 1);
    ox = (W - (cols - 1) * PITCH) / 2;
    oy = (H - (rows - 1) * PITCH) / 2;
    hashes = new Float32Array(cols * rows);
    for (let c = 0; c < cols; c++) for (let rr = 0; rr < rows; rr++) hashes[c * rows + rr] = frac(Math.sin(c * 12.9898 + rr * 78.233) * 43758.5453);
    if (!ready || !dragging) {
      target = stopX(index);
      if (!ready || reduced) {
        x = target;
        v = 0;
      }
    }
    ready = true;
  }

  function place() {
    thumb.style.transform = `translate3d(${(x - THUMB_W / 2).toFixed(2)}px, 0, 0)`;
  }

  function draw(now: number) {
    if (!ctx || !W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W + PAD * 2, H + PAD * 2);
    ctx.save();
    ctx.translate(PAD, PAD);

    // Lattice, clipped to the rounded track.
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(0, 0, W, H, RADIUS);
    ctx.clip();

    const s = sFrac();
    const fade = W * (0.4 + 0.2 * s);
    const litL = accent[0] - 0.06 + 0.05 * s;
    const litC = accent[1] * (0.5 + 0.17 * s);
    const density = 0.5 + 0.17 * s;
    const peak = 0.55 + 0.15 * s;
    const t = now / 1000;

    ctx.fillStyle = "rgb(255 255 255 / 0.1)";
    ctx.beginPath();
    for (let c = 0; c < cols; c++) {
      const px = ox + c * PITCH;
      for (let r = 0; r < rows; r++) {
        const py = oy + r * PITCH;
        ctx.moveTo(px + DOT / 2, py);
        ctx.arc(px, py, DOT / 2, 0, 6.2832);
      }
    }
    ctx.fill();

    ctx.fillStyle = color(litL, litC);
    for (let c = 0; c < cols; c++) {
      const px = ox + c * PITCH;
      if (px >= x - 1) continue;
      const d = x - px;
      const f = clamp(1 - d / fade, 0, 1);
      for (let r = 0; r < rows; r++) {
        const h = hashes[c * rows + r];
        const wob = amp > 0.01 ? Math.sin(t * 3.4 + h * 6.2832) : 0;
        const p = d < 14 ? 1 : f ** 0.85 * density + 0.04 + amp * 0.12 * wob;
        if (h > p) continue;
        const alpha = peak * (0.35 + 0.65 * f) * (1 + amp * 0.4 * wob);
        ctx.globalAlpha = clamp(alpha, 0, 1);
        const py = oy + r * PITCH;
        ctx.beginPath();
        ctx.arc(px, py, DOT / 2, 0, 6.2832);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Arrival burst: flash, rings and sparks, from the thumb.
    const cx = x;
    const cy = H / 2;
    if (flashAt >= 0) {
      const k = (now - flashAt) / 280;
      if (k < 1) {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 44);
        g.addColorStop(0, color(accent[0] + 0.1, accent[1] * 0.8, 0.5 * (1 - k)));
        g.addColorStop(1, color(accent[0], accent[1], 0));
        ctx.fillStyle = g;
        ctx.fillRect(cx - 44, cy - 44, 88, 88);
      } else flashAt = -1;
    }
    if (ringsAt >= 0) {
      let alive = false;
      for (let i = 0; i < 3; i++) {
        const k = (now - ringsAt - i * 90) / 700;
        if (k < 0) {
          alive = true;
          continue;
        }
        if (k >= 1) continue;
        alive = true;
        const e = 1 - (1 - k) ** 3;
        ctx.strokeStyle = color(accent[0] + 0.12, accent[1] * 0.8, 0.55 * (1 - k));
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, 6 + e * 34, 0, 6.2832);
        ctx.stroke();
      }
      if (!alive) ringsAt = -1;
    }
    if (sparks.length) {
      sparks = sparks.filter((p) => now - p.born < p.life);
      ctx.fillStyle = color(accent[0] + 0.14, accent[1] * 0.7);
      for (const p of sparks) {
        const k = (now - p.born) / p.life;
        const e = 1 - (1 - k) ** 3;
        const dist = p.speed * e;
        ctx.globalAlpha = (1 - k) * 0.9;
        ctx.fillRect(cx + Math.cos(p.a) * dist - p.size / 2, cy + Math.sin(p.a) * dist * 0.8 - p.size / 2, p.size, p.size);
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function step(now: number) {
    raf = 0;
    if (paused) return;
    const dt = Math.min((now - (last || now)) / 1000, 1 / 30);
    last = now;

    // Spring: stiff and critically damped while dragging, slightly under-damped when settling.
    const k = dragging ? 1400 : 460;
    const cDamp = dragging ? 2 * Math.sqrt(k) : 2 * Math.sqrt(k) * 0.7;
    const n = 4;
    for (let i = 0; i < n; i++) {
      const h = dt / n;
      v += (-k * (x - target) - cDamp * v) * h;
      x += v * h;
    }
    const moving = Math.abs(x - target) > 0.04 || Math.abs(v) > 0.04;
    if (!moving) {
      x = target;
      v = 0;
    }

    const goal = excited ? 1 : 0;
    amp += (goal - amp) * Math.min(1, dt * (excited ? 8 : 6));
    if (!excited && amp < 0.01) amp = 0;

    place();
    draw(now);

    const burstAlive = flashAt >= 0 || ringsAt >= 0 || sparks.length > 0;
    if (moving || amp > 0 || burstAlive) raf = requestAnimationFrame(step);
    else last = 0;
  }

  function kick() {
    if (!raf && !paused) raf = requestAnimationFrame(step);
  }

  const ro = new ResizeObserver(() => {
    const was = W;
    measure();
    if (W !== was) {
      place();
      draw(performance.now());
    }
  });
  ro.observe(track);
  measure();
  place();
  draw(performance.now());
  thumb.dataset.ready = "true";

  const toX = (clientX: number) => clamp(clientX - track.getBoundingClientRect().left, THUMB_W / 2, W - THUMB_W / 2);

  return {
    setStop(i, animate = true) {
      index = i;
      if (dragging) return;
      target = stopX(i);
      if (reduced || !animate) {
        x = target;
        v = 0;
      }
      kick();
    },
    beginDrag(clientX) {
      dragging = true;
      target = toX(clientX);
      if (reduced) x = target;
      kick();
    },
    dragTo(clientX) {
      if (!dragging) return;
      target = toX(clientX);
      if (reduced) x = target;
      kick();
    },
    endDrag(i) {
      dragging = false;
      index = i;
      target = stopX(i);
      if (reduced) {
        x = target;
        v = 0;
      }
      kick();
    },
    excite() {
      if (reduced) return;
      window.clearTimeout(holdTimer);
      excited = true;
      kick();
    },
    release() {
      window.clearTimeout(holdTimer);
      holdTimer = window.setTimeout(() => {
        excited = false;
        kick();
      }, HOLD_MS);
    },
    burst() {
      if (reduced) return;
      const now = performance.now();
      flashAt = now;
      ringsAt = now;
      sparks = Array.from({ length: MAX_SPARKS }, () => ({
        a: Math.random() * 6.2832,
        speed: 18 + Math.random() * 40,
        size: 1.2 + Math.random() * 1.4,
        life: 450 + Math.random() * 350,
        born: now,
      }));
      kick();
    },
    setPaused(p) {
      paused = p;
      if (p) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
        window.clearTimeout(holdTimer);
        excited = false;
        amp = 0;
        flashAt = ringsAt = -1;
        sparks = [];
        x = target;
        v = 0;
      } else {
        place();
        draw(performance.now());
      }
    },
    resize() {
      measure();
      place();
      draw(performance.now());
    },
    destroy() {
      cancelAnimationFrame(raf);
      window.clearTimeout(holdTimer);
      ro.disconnect();
    },
  };
}
