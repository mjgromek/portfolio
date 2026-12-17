"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

const getSnapshot = () => window.matchMedia(QUERY).matches;
/** On the server we don't know yet; render the full-motion markup (motion is a layer on top). */
const getServerSnapshot = () => false;

/**
 * True when the visitor prefers reduced motion. Live: updates if the OS setting changes.
 * Uses useSyncExternalStore (react-hooks v7 forbids setState inside effects).
 * For GSAP, prefer gsap.matchMedia() with `motionQueries` instead of branching in React.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

const getAllowed = () => !window.matchMedia(QUERY).matches;
const getAllowedOnServer = () => false;

/**
 * True only once we're on the client AND the visitor has no reduced-motion preference.
 * Use this to decide whether to MOUNT motion-only machinery (Lenis, cursor follower, intro):
 * it stays false through SSR and hydration, so nothing mounts and then immediately unmounts.
 */
export function useMotionAllowed(): boolean {
  return useSyncExternalStore(subscribe, getAllowed, getAllowedOnServer);
}
