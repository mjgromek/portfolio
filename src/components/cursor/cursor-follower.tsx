"use client";

import { useRef, useSyncExternalStore } from "react";

import { dur, gsapEase } from "@/lib/motion/tokens";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { useMotionAllowed } from "@/lib/motion/use-reduced-motion";

/**
 * Desktop cursor follower (PLAN §5 Global).
 *
 * - Mounted only for `(hover: hover) and (pointer: fine)` with motion allowed, so SSR, touch and
 *   reduced motion render nothing at all.
 * - The native cursor is never hidden. An 8 px dot trails it; over a `[data-cursor]` element the
 *   dot grows into a 32 px ring with a mono label (`data-cursor="Open"`).
 * - Hidden over form fields, code and contenteditable, and while a text selection is being dragged.
 * - transform + opacity only; nothing reads layout per frame.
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
const SUPPRESS = "input, textarea, select, [contenteditable]:not([contenteditable='false']), pre, code, [data-cursor='none']";

export function CursorFollower() {
  const fine = useSyncExternalStore(subscribe, getFine, getFineOnServer);
  const motionAllowed = useMotionAllowed();
  if (!fine || !motionAllowed) return null;
  return <Follower />;
}

function Follower() {
  const scope = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelWrapRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const root = scope.current;
      const dot = dotRef.current;
      const ring = ringRef.current;
      const label = labelRef.current;
      const labelWrap = labelWrapRef.current;
      if (!root || !dot || !ring || !label || !labelWrap) return;

      // Positions are the element centre; the markup centres each layer with negative margins.
      const dotX = gsap.quickTo(dot, "x", { duration: 0.08, ease: "power3.out" });
      const dotY = gsap.quickTo(dot, "y", { duration: 0.08, ease: "power3.out" });
      const ringX = gsap.quickTo(ring, "x", { duration: 0.28, ease: "power3.out" });
      const ringY = gsap.quickTo(ring, "y", { duration: 0.28, ease: "power3.out" });
      const labelX = gsap.quickTo(labelWrap, "x", { duration: 0.28, ease: "power3.out" });
      const labelY = gsap.quickTo(labelWrap, "y", { duration: 0.28, ease: "power3.out" });

      gsap.set(root, { opacity: 0 });
      gsap.set(ring, { scale: 0.25, opacity: 0 });

      let shown = false;
      let suppressed = false;
      let active = false;
      let selecting = false;
      let pointerDown = false;

      const syncRoot = () => {
        const visible = shown && !suppressed && !selecting && !document.hidden;
        gsap.to(root, { opacity: visible ? 1 : 0, duration: dur.fast, overwrite: "auto" });
      };

      const setActive = (next: boolean, text = "") => {
        if (next) label.textContent = text;
        if (next === active) return;
        active = next;
        gsap.to(dot, { opacity: next ? 0 : 1, duration: dur.fast, overwrite: "auto" });
        gsap.to(ring, {
          scale: next ? 1 : 0.25,
          opacity: next ? 1 : 0,
          duration: dur.base,
          ease: gsapEase.out,
          overwrite: "auto",
        });
        gsap.to(label, {
          opacity: next ? 1 : 0,
          x: next ? 0 : -4,
          duration: dur.base,
          ease: gsapEase.out,
          overwrite: "auto",
        });
      };

      gsap.set(label, { opacity: 0, x: -4 });

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (!shown) {
          // First move: snap into place so it never flies in from the corner.
          gsap.set([dot, ring, labelWrap], { x: e.clientX, y: e.clientY });
          shown = true;
          syncRoot();
        }
        dotX(e.clientX);
        dotY(e.clientY);
        ringX(e.clientX);
        ringY(e.clientY);
        labelX(e.clientX);
        labelY(e.clientY);
      };

      const onOver = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const target = e.target instanceof Element ? e.target : null;
        const nextSuppressed = !!target?.closest(SUPPRESS);
        if (nextSuppressed !== suppressed) {
          suppressed = nextSuppressed;
          syncRoot();
        }
        const el = target?.closest<HTMLElement>("[data-cursor]");
        const text = el?.dataset.cursor;
        if (el && text && text !== "none") setActive(true, text);
        else setActive(false);
      };

      const onDown = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        pointerDown = true;
        if (!active) return;
        gsap.to(ring, { scale: 0.85, duration: dur.press, overwrite: "auto" });
      };
      const onUp = () => {
        pointerDown = false;
        if (selecting) {
          selecting = false;
          syncRoot();
        }
        if (active) gsap.to(ring, { scale: 1, duration: dur.fast, overwrite: "auto" });
      };
      const onSelection = () => {
        if (!pointerDown) return;
        const sel = document.getSelection();
        const next = !!sel && !sel.isCollapsed;
        if (next !== selecting) {
          selecting = next;
          syncRoot();
        }
      };

      const onLeave = () => {
        shown = false;
        setActive(false);
        syncRoot();
      };
      const onVisibility = () => syncRoot();

      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerover", onOver, { passive: true });
      document.addEventListener("pointerdown", onDown, { passive: true });
      document.addEventListener("pointerup", onUp, { passive: true });
      document.addEventListener("selectionchange", onSelection);
      document.documentElement.addEventListener("mouseleave", onLeave);
      document.addEventListener("visibilitychange", onVisibility);

      return () => {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerover", onOver);
        document.removeEventListener("pointerdown", onDown);
        document.removeEventListener("pointerup", onUp);
        document.removeEventListener("selectionchange", onSelection);
        document.documentElement.removeEventListener("mouseleave", onLeave);
        document.removeEventListener("visibilitychange", onVisibility);
      };
    },
    { scope },
  );

  return (
    <div
      ref={scope}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
      style={{ opacity: 0 }}
    >
      <div
        ref={ringRef}
        className="border-accent/70 absolute top-0 left-0 -mt-4 -ml-4 size-8 rounded-full border will-change-transform"
      />
      <div ref={labelWrapRef} className="absolute top-0 left-0 will-change-transform">
        <span
          ref={labelRef}
          className="text-label text-fg bg-bg border-hairline absolute top-0 left-[22px] -mt-2.5 block rounded-full border px-2 font-mono leading-5 whitespace-nowrap"
        />
      </div>
      <div
        ref={dotRef}
        className="bg-accent absolute top-0 left-0 -mt-1 -ml-1 size-2 rounded-full will-change-transform"
      />
    </div>
  );
}
