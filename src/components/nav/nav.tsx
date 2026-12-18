"use client";

/**
 * Floating pill nav (PLAN.md §5.1). Owner: hero-motion.
 * - Compacts on scroll down, returns on scroll up (and on hover or keyboard focus). Only transform
 *   and opacity move; see nav.module.css. Never compacts under reduced motion or near the top.
 * - ⌘K hint opens the palette through the event bus. Below `sm` the links live in a sheet menu.
 */

import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";

import { Todo } from "@/components/ui/todo";
import { isTodo, profile } from "@/content/profile";
import { openPalette } from "@/lib/events";
import { cn } from "@/lib/utils";

import { MobileMenu } from "./mobile-menu";
import { navLinks } from "./nav-links";
import styles from "./nav.module.css";
import { useSectionLink } from "./use-section-link";

/** Scroll distance (px) in one direction before the pill changes state; ignores trackpad jitter. */
const DIRECTION_THRESHOLD = 8;
/** Always expanded above this scroll position. */
const TOP_ZONE = 120;
/** Gap (px) between the name and ⌘K when compact: the natural mr-2 + gap-1, so on mobile (no links) nothing moves. */
const COMPACT_GAP = 12;

const linkClass =
  "inline-flex h-8 items-center rounded-full px-3 text-sm text-fg-muted transition-colors duration-(--dur-fast) hover:text-fg focus-visible:text-fg";

export function Nav() {
  const navRef = useRef<HTMLElement>(null);
  const startRef = useRef<HTMLAnchorElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const onSectionClick = useSectionLink();
  useCompactOnScroll(navRef, startRef, endRef);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-40 flex justify-center px-4">
      <nav
        ref={navRef}
        aria-label="Primary"
        className={cn(styles.nav, "pointer-events-auto flex items-center gap-1 p-1.5 pl-4")}
      >
        <span aria-hidden className={cn(styles.surface, styles.middle)} />
        <span aria-hidden className={cn(styles.surface, styles.capStart, styles.start)} />
        <span aria-hidden className={cn(styles.surface, styles.capEnd, styles.end)} />

        <Link
          ref={startRef}
          href="/"
          onClick={(e) => onSectionClick(e, "top")}
          className={cn(styles.start, "mr-2 rounded-full text-sm font-medium whitespace-nowrap text-fg")}
        >
          {profile.name}
        </Link>

        <ul className={cn(styles.links, "hidden items-center gap-1 sm:flex")}>
          {navLinks.map((l) => (
            <li key={l.id}>
              <Link href={`/#${l.id}`} onClick={(e) => onSectionClick(e, l.id)} className={linkClass}>
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            {isTodo(profile.cv) ? (
              <Todo inline note="CV link" className="mx-2" />
            ) : (
              <a href={profile.cv.href} className={linkClass}>
                CV
              </a>
            )}
          </li>
        </ul>

        <div ref={endRef} className={cn(styles.end, "flex items-center")}>
          <PaletteHint />
          <MobileMenu />
        </div>
      </nav>
    </header>
  );
}

function PaletteHint() {
  const mac = useIsMac();
  return (
    <button
      type="button"
      onClick={openPalette}
      aria-keyshortcuts="Meta+K Control+K"
      className="ml-1 hidden h-8 items-center gap-1 rounded-full border border-hairline px-3 font-mono text-xs text-fg-muted transition-[color,border-color,transform] duration-(--dur-fast) ease-(--ease-out) hover:border-strong hover:text-fg active:scale-[0.97] sm:inline-flex"
    >
      <span className="sr-only">Open command palette</span>
      <kbd aria-hidden className="font-mono">
        {mac ? "⌘K" : "Ctrl K"}
      </kbd>
    </button>
  );
}

const noopSubscribe = () => () => {};
const readIsMac = () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
/** ⌘K on the server and on Apple devices; "Ctrl K" elsewhere after hydration. */
function useIsMac(): boolean {
  return useSyncExternalStore(noopSubscribe, readIsMac, () => true);
}

/**
 * Toggles data-compact on the nav from scroll direction. Writes to the DOM directly (no React
 * state): scrolling never re-renders the nav. Re-runs cleanly after <Activity> hide → show.
 */
function useCompactOnScroll(
  navRef: React.RefObject<HTMLElement | null>,
  startRef: React.RefObject<HTMLElement | null>,
  endRef: React.RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const nav = navRef.current;
    const start = startRef.current;
    const end = endRef.current;
    if (!nav || !start || !end) return;

    // Each cap moves by half the space between the name and the ⌘K group (minus the compact gap);
    // the middle (pill width minus both caps) shrinks by the same total. Layout sizes (offset*)
    // ignore transforms, so measuring while compact is fine.
    const measure = () => {
      const shift = Math.max(0, (end.offsetLeft - (start.offsetLeft + start.offsetWidth) - COMPACT_GAP) / 2);
      const cap = nav.offsetHeight / 2;
      const middle = nav.offsetWidth - 2 * cap;
      nav.style.setProperty("--nav-cap", `${cap}px`);
      nav.style.setProperty("--nav-shift", `${shift}px`);
      nav.style.setProperty("--nav-scale", middle > 0 ? String(Math.max(0, (middle - 2 * shift) / middle)) : "1");
    };
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(nav);
    measure();

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let anchorY = window.scrollY;
    let frame = 0;

    const setCompact = (compact: boolean) => nav.toggleAttribute("data-compact", compact);

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (reduce.matches || y < TOP_ZONE) {
        setCompact(false);
        anchorY = y;
        return;
      }
      const delta = y - anchorY;
      if (Math.abs(delta) < DIRECTION_THRESHOLD) return;
      setCompact(delta > 0);
      anchorY = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    reduce.addEventListener("change", update);
    update();

    return () => {
      window.removeEventListener("scroll", onScroll);
      reduce.removeEventListener("change", update);
      if (frame) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      setCompact(false);
    };
  }, [navRef, startRef, endRef]);
}
