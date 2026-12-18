/**
 * First-visit intro (PLAN.md §4.1). Owner: hero-motion. Server component: no client JS.
 *
 * A --bg overlay where "Michał Gromek" types in, letter by letter, in mono with a letter counter
 * in the corner, then lifts away with clip-path. All of it is CSS (intro.module.css), so it plays
 * before hydration and stays smooth while the main bundle parses. A tiny inline script, which runs
 * as soon as the overlay is parsed (before first paint), decides whether to show it:
 * - first visit in this tab session only (sessionStorage), never under reduced motion;
 * - any key, click, wheel or touch skips it (fast exit);
 * - it fires the "intro:done" event as it starts leaving, which starts the hero resolve.
 * Without JS (or on a client-side navigation back home, where the script isn't rendered at all)
 * the overlay stays display: none.
 * The hero is never hidden or delayed: it paints under the overlay, so LCP doesn't move.
 *
 * Mount <Intro /> as the first child of the home page and <IntroScript /> as its last; the head
 * script lives in the root layout. The hero finds it by id (#intro), wherever it is.
 */

import { profile } from "@/content/profile";

import { FirstLoadScript } from "./first-load-script";
import { INTRO_DONE_EVENT } from "./intro-gate";
import styles from "./intro.module.css";

/** When the curtain starts lifting (ms): the letters' stagger + their enter, plus a short hold. */
const EXIT_AT_MS = 700;
const SEEN_KEY = "intro-seen";

/**
 * 1. In <head> (root layout): decide before any of <body> is parsed, and mark <html> so the CSS shows
 *    the curtain from the very first paint. Deciding here (not in an inline script above the hero)
 *    matters for LCP: a parser-blocking script in <body> lets the browser paint what's parsed so far
 *    (only the intro), so the hero painted a frame later, after the JS had run, and Lighthouse's
 *    simulation then put LCP at ~2 s instead of ~1 s.
 */
export const introHeadScript = `(function(){try{if(location.pathname!=="/")return;if(sessionStorage.getItem("${SEEN_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;sessionStorage.setItem("${SEEN_KEY}","1");window.__introT0=performance.now();document.documentElement.setAttribute("data-intro-first","")}catch(e){}})();`;

/**
 * 2. At the end of the page (<IntroScript />, after the footer): hand the state to #intro, wire up
 *    skip, and leave at EXIT_AT_MS after the head script ran (not after this one).
 */
const script = `(function(){var d=document.documentElement,el=document.getElementById("intro");if(!el||!d.hasAttribute("data-intro-first"))return;d.removeAttribute("data-intro-first");el.dataset.intro="play";var done=false,evs=["keydown","pointerdown","wheel","touchstart"];function exit(fast){if(done)return;done=true;evs.forEach(function(n){removeEventListener(n,skip,true)});el.dataset.intro=fast?"skip":"exit";el.addEventListener("animationend",function(e){if(e.target===el)el.dataset.intro="gone"});window.dispatchEvent(new Event("${INTRO_DONE_EVENT}"))}function skip(){exit(true)}evs.forEach(function(n){addEventListener(n,skip,{capture:true,passive:true})});var t0=window.__introT0||performance.now();setTimeout(function(){exit(false)},Math.max(0,${EXIT_AT_MS}-(performance.now()-t0)))})();`;

export function Intro() {
  const letters = Array.from(profile.name);
  return (
    <>
      <div
        id="intro"
        aria-hidden
        suppressHydrationWarning
        className={styles.intro}
        style={{ "--count": letters.length } as React.CSSProperties}
      >
        <p className={styles.name}>
          {letters.map((ch, i) => (
            <span key={i} style={{ "--i": i } as React.CSSProperties}>
              {ch === " " ? "\u00a0" : ch}
            </span>
          ))}
        </p>
        <p className={styles.counter}>
          <span className={styles.count} /> / {String(letters.length).padStart(2, "0")}
        </p>
      </div>
    </>
  );
}

/** The intro's body script. Mount it at the END of the home page (after <Footer />): see `script`. */
export function IntroScript() {
  return <FirstLoadScript html={script} />;
}
