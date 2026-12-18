/**
 * Hand-off between the first-visit intro (preloader/intro.tsx) and what plays under it (the hero
 * resolve, the git-log stagger). The intro runs before hydration from an inline script, so its
 * state lives on the DOM: #intro[data-intro="play"] while it covers the page, and a window
 * "intro:done" event when it starts leaving (or is skipped).
 * Not a client module: intro.tsx (a server component) imports INTRO_DONE_EVENT from here.
 */

export const INTRO_DONE_EVENT = "intro:done";

/** True while the intro covers the page (things under it may set up their entrance). */
export function introPlaying(): boolean {
  return typeof document !== "undefined" && document.getElementById("intro")?.dataset.intro === "play";
}

/**
 * Runs `fn` now, or as the intro starts leaving. `fn` gets `waited: true` in the second case, so
 * it can hold back until the part of the page it animates is uncovered. Returns an unsubscribe.
 */
export function afterIntro(fn: (waited: boolean) => void): () => void {
  if (!introPlaying()) {
    fn(false);
    return () => {};
  }
  const onDone = () => fn(true);
  window.addEventListener(INTRO_DONE_EVENT, onDone, { once: true });
  return () => window.removeEventListener(INTRO_DONE_EVENT, onDone);
}
