"use client";

import { useRef, useSyncExternalStore } from "react";

import { dur, exitFactor, gsapEase } from "@/lib/motion/tokens";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { useMotionAllowed } from "@/lib/motion/use-reduced-motion";

/**
 * Desktop cursor (PLAN §5 Global). One shape, three states:
 *
 *  1. idle    : a 14 px white disc, `mix-blend-mode: difference`, short lag, velocity stretch.
 *  2. snapped : over a / button / [role=button] it morphs into a rounded rect around the element
 *               (opt out per element or subtree with data-cursor-snap="off": it stays the idle disc).
 *  3. labelled: over [data-cursor="Label"] it grows into an 88 px Iris disc with a mono label.
 *
 * Technique: the shape is ONE fixed 640x320 layer that only ever moves with `transform`
 * (x, y, rotation, scaleX). Its visible silhouette is a `clip-path: inset(... round r)` on that small
 * layer, so the disc, the rect and the 88 px disc are the same element and corner radii stay
 * correct (scaling a rounded box would squash them). Width and height are never animated.
 *
 * Mounted only for `(hover: hover) and (pointer: fine)` with motion allowed. The native cursor is
 * never hidden. Hidden over form fields, code and during text selection.
 */

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(FINE_POINTER);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}
const getFine = () => window.matchMedia(FINE_POINTER).matches;
const getFineOnServer = () => false;

/** Elements where a follower would fight the text caret or selection. */
const SUPPRESS =
  "input, textarea, select, [contenteditable]:not([contenteditable='false']), pre, code, [data-cursor='none']";
const INTERACTIVE = "a[href], button:not(:disabled), [role='button']";

const LAYER_W = 640;
const LAYER_H = 320;
const DISC = 14;
const LABEL_DISC = 88;
const PAD = 6;
/** Snap only to compact controls (nav links, buttons, pills); bigger links keep the idle disc. */
const SNAP_MAX_H = 64;
const FOLLOW_MAX = 4;

export function CursorFollower() {
  const fine = useSyncExternalStore(subscribe, getFine, getFineOnServer);
  const motionAllowed = useMotionAllowed();
  if (!fine || !motionAllowed) return null;
  return <Follower />;
}

type Mode = "idle" | "snapped" | "label";

function Follower() {
  const shapeRef = useRef<HTMLDivElement>(null);
  const labelWrapRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const arrowRef = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const shape = shapeRef.current;
    const labelWrap = labelWrapRef.current;
    const label = labelRef.current;
    const arrow = arrowRef.current;
    if (!shape || !labelWrap || !label || !arrow) return;

    // Silhouette state, animated as a plain object; render() writes one clip-path string.
    const sil = { w: DISC, h: DISC, r: DISC / 2, k: 1 };
    const render = () => {
      const w = sil.w * sil.k;
      const h = sil.h * sil.k;
      const r = Math.min(sil.r * sil.k, w / 2, h / 2);
      const ix = (LAYER_W - w) / 2;
      const iy = (LAYER_H - h) / 2;
      shape.style.clipPath = `inset(${iy}px ${ix}px ${iy}px ${ix}px round ${r}px)`;
    };
    render();

    const mx = gsap.quickTo(shape, "x", { duration: 0.12, ease: gsapEase.out });
    const my = gsap.quickTo(shape, "y", { duration: 0.12, ease: gsapEase.out });
    const lx = gsap.quickTo(labelWrap, "x", { duration: 0.12, ease: gsapEase.out });
    const ly = gsap.quickTo(labelWrap, "y", { duration: 0.12, ease: gsapEase.out });
    const stretch = gsap.quickTo(shape, "scaleX", { duration: 0.2, ease: gsapEase.out });

    gsap.set([shape, labelWrap], { opacity: 0 });
    gsap.set([label, arrow], { opacity: 0 });

    let mode: Mode = "idle";
    let shown = false;
    let suppressed = false;
    let selecting = false;
    let pointerDown = false;
    let px = 0;
    let py = 0;
    let target: HTMLElement | null = null;
    let box = { cx: 0, cy: 0 };
    let dirty = false;

    const syncVisible = () => {
      const visible = shown && !suppressed && !selecting && !document.hidden;
      gsap.to([shape, labelWrap], { opacity: visible ? 1 : 0, duration: dur.fast, overwrite: "auto" });
    };

    const place = () => {
      let x = px;
      let y = py;
      if (mode === "snapped") {
        x = box.cx + gsap.utils.clamp(-FOLLOW_MAX, FOLLOW_MAX, (px - box.cx) * 0.08);
        y = box.cy + gsap.utils.clamp(-FOLLOW_MAX, FOLLOW_MAX, (py - box.cy) * 0.08);
      }
      mx(x);
      my(y);
      lx(x);
      ly(y);
    };

    const morph = (w: number, h: number, r: number, exit: boolean) => {
      gsap.to(sil, {
        w,
        h,
        r,
        duration: exit ? dur.base * exitFactor : dur.base,
        ease: gsapEase.out,
        overwrite: "auto",
        onUpdate: render,
      });
    };

    const measure = (el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      const w = rect.width + PAD * 2;
      const h = rect.height + PAD * 2;
      box = { cx: rect.left + rect.width / 2, cy: rect.top + rect.height / 2 };
      return { w, h, r: Math.min(radius + PAD, w / 2, h / 2) };
    };

    const setMode = (next: Mode, el: HTMLElement | null = null, text = "") => {
      if (next === mode && el === target) return;
      const prev = mode;
      mode = next;
      target = el;

      if (next === "label") {
        label.textContent = text;
        shape.style.mixBlendMode = "normal";
        gsap.set(shape, { backgroundColor: "var(--accent)", rotation: 0 });
        stretch(1);
        morph(LABEL_DISC, LABEL_DISC, LABEL_DISC / 2, false);
        gsap.to([label, arrow], { opacity: 1, duration: dur.base, delay: 0.06, overwrite: "auto" });
      } else {
        if (prev === "label") {
          shape.style.mixBlendMode = "difference";
          gsap.set(shape, { backgroundColor: "#fff" });
          gsap.to([label, arrow], { opacity: 0, duration: dur.fast * exitFactor, overwrite: "auto" });
        }
        if (next === "snapped" && el) {
          const m = measure(el);
          gsap.set(shape, { rotation: 0 });
          stretch(1);
          morph(m.w, m.h, m.r, false);
        } else {
          morph(DISC, DISC, DISC / 2, true);
        }
      }
      place();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX;
      py = e.clientY;
      if (!shown) {
        // First move: snap into place so it never flies in from the corner.
        gsap.set([shape, labelWrap], { x: px, y: py });
        shown = true;
        syncVisible();
      }
      place();
    };

    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const t = e.target instanceof Element ? e.target : null;
      const nextSuppressed = !!t?.closest(SUPPRESS);
      if (nextSuppressed !== suppressed) {
        suppressed = nextSuppressed;
        syncVisible();
      }
      const labelled = t?.closest<HTMLElement>("[data-cursor]");
      const text = labelled?.dataset.cursor;
      if (labelled && text && text !== "none") return setMode("label", labelled, text);
      const el = t?.closest("[data-cursor-snap='off']") ? null : (t?.closest<HTMLElement>(INTERACTIVE) ?? null);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.height <= SNAP_MAX_H && rect.width + PAD * 2 <= LAYER_W) return setMode("snapped", el);
      }
      setMode("idle");
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerDown = true;
      gsap.to(sil, { k: 0.9, duration: dur.press, ease: gsapEase.out, overwrite: "auto", onUpdate: render });
    };
    const onUp = () => {
      pointerDown = false;
      gsap.to(sil, { k: 1, duration: dur.fast, ease: gsapEase.out, overwrite: "auto", onUpdate: render });
      if (selecting) {
        selecting = false;
        syncVisible();
      }
    };
    const onSelection = () => {
      if (!pointerDown) return;
      const sel = document.getSelection();
      const next = !!sel && !sel.isCollapsed;
      if (next !== selecting) {
        selecting = next;
        syncVisible();
      }
    };

    // While snapped, scrolling moves the element under a still pointer: re-measure once per frame.
    const onScroll = () => {
      dirty = true;
    };

    // Velocity stretch (idle only): read our own rendered position, no layout reads.
    let lastX = 0;
    let lastY = 0;
    const tick = () => {
      const x = gsap.getProperty(shape, "x") as number;
      const y = gsap.getProperty(shape, "y") as number;
      if (dirty && mode === "snapped" && target?.isConnected) {
        dirty = false;
        const m = measure(target);
        gsap.to(sil, { w: m.w, h: m.h, r: m.r, duration: dur.fast, overwrite: "auto", onUpdate: render });
        place();
      }
      if (mode === "idle") {
        const dx = x - lastX;
        const dy = y - lastY;
        const speed = Math.hypot(dx, dy);
        if (speed > 2) gsap.set(shape, { rotation: (Math.atan2(dy, dx) * 180) / Math.PI });
        stretch(1 + Math.min(0.3, speed / 70));
      }
      lastX = x;
      lastY = y;
    };

    const onLeave = () => {
      shown = false;
      setMode("idle");
      syncVisible();
    };
    const onVisibility = () => syncVisible();

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("selectionchange", onSelection);
    document.addEventListener("visibilitychange", onVisibility);
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    gsap.ticker.add(tick);

    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("selectionchange", onSelection);
      document.removeEventListener("visibilitychange", onVisibility);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      gsap.ticker.remove(tick);
      gsap.killTweensOf(sil);
    };
  });

  return (
    <>
      <div
        ref={shapeRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9999] -mt-40 -ml-80 h-80 w-[640px] bg-white will-change-transform"
        style={{ mixBlendMode: "difference", opacity: 0 }}
      />
      <div
        ref={labelWrapRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[10000] will-change-transform"
        style={{ opacity: 0 }}
      >
        <div className="text-accent-ink absolute top-0 left-0 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5">
          <span ref={labelRef} className="text-label font-mono leading-4 whitespace-nowrap" />
          <span ref={arrowRef} className="font-mono text-sm leading-none">
            ↗
          </span>
        </div>
      </div>
    </>
  );
}
