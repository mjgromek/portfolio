"use client";

/**
 * Smooth scroll: Lenis driven by GSAP's ticker, so there's ONE clock for scroll and animation.
 *
 * - Not mounted at all under prefers-reduced-motion (Lenis's own respectReducedMotion would keep it
 *   running with lerp 1; CLAUDE.md says "Lenis is off").
 * - Touch scrolling stays native (syncTouch: false).
 * - Never set `scroll-behavior: smooth` / Tailwind `scroll-smooth` / data-scroll-behavior on <html>:
 *   it fights Lenis.
 * - After a client navigation: resize Lenis to the new page and refresh ScrollTrigger once.
 *   One more refresh after web fonts load (they change layout). No other global refreshes.
 */

import "lenis/dist/lenis.css";

import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import type { LenisOptions } from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { gsap, ScrollTrigger } from "./gsap";
import { registerLenis } from "./scroll";
import { useMotionAllowed } from "./use-reduced-motion";

const LENIS_OPTIONS: LenisOptions = {
  autoRaf: false, // driven by gsap.ticker below
  lerp: 0.1,
  syncTouch: false,
  stopInertiaOnNavigate: true,
};

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const motionAllowed = useMotionAllowed();
  return (
    <>
      {motionAllowed ? <LenisRoot /> : null}
      {children}
    </>
  );
}

function LenisRoot() {
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(update);
      gsap.ticker.lagSmoothing(500, 33); // GSAP's default
    };
  }, []);

  return (
    <ReactLenis root options={LENIS_OPTIONS} ref={lenisRef}>
      <ScrollTriggerSync />
    </ReactLenis>
  );
}

function ScrollTriggerSync() {
  const lenis = useLenis(ScrollTrigger.update);
  const pathname = usePathname();
  const previousPath = useRef(pathname);

  // Let scrollToId() (nav, ⌘K, citation chips) use this instance.
  useEffect(() => {
    registerLenis(lenis);
    return () => registerLenis(undefined);
  }, [lenis]);

  // After a route change, Next has already scrolled; resync Lenis and recompute triggers once.
  useEffect(() => {
    if (!lenis || previousPath.current === pathname) return;
    previousPath.current = pathname;
    lenis.resize();
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [lenis, pathname]);

  // Web fonts change line breaks → trigger positions; refresh once when they're ready.
  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
