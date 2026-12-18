"use client";

/**
 * Hand-off between the first-visit intro and the hero resolve (both hero-motion).
 * The hero waits for the intro to finish before resolving; with no intro playing it starts at once.
 */

let playing = false;
const waiters = new Set<() => void>();

/** Called by the intro when it starts covering the page. */
export function markIntroPlaying(): void {
  playing = true;
}

/** Called by the intro once it starts leaving (or is skipped). */
export function markIntroDone(): void {
  playing = false;
  for (const fn of waiters) fn();
  waiters.clear();
}

/** True while the intro covers the page (things under it may set up their entrance). */
export function introPlaying(): boolean {
  return playing;
}

/** Runs `fn` now, or when the intro finishes. Returns an unsubscribe. */
export function afterIntro(fn: () => void): () => void {
  if (!playing) {
    fn();
    return () => {};
  }
  waiters.add(fn);
  return () => waiters.delete(fn);
}
