"use client";

/**
 * Contact intent slider (PLAN.md §4.5): a native <input type="range"> with 4 stops, restyled.
 * Arrow keys, Home/End, touch and form semantics come from the browser. The shimmer is WAAPI on
 * transform/opacity only, runs while hovered, focused or dragged, and settles about 1.5 s later.
 */

import { useEffect, useRef, useState } from "react";

import { CONTACT_INTENTS, type ContactIntent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

import { INTENT_META } from "./intent-meta";
import "./intent-slider.css";

const MAX_DOTS = 24;
const SETTLE_MS = 1500;

/** Deterministic scatter so server and client markup match. */
const frac = (n: number) => n - Math.floor(n);

export function IntentSlider({
  value,
  onChange,
  id = "intent",
}: {
  value: ContactIntent;
  onChange: (next: ContactIntent) => void;
  id?: string;
}) {
  const index = CONTACT_INTENTS.indexOf(value);
  const pct = (index / (CONTACT_INTENTS.length - 1)) * 100;
  const label = INTENT_META[value].label;

  const rootRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const animations = useRef<Animation[]>([]);
  const [on, setOn] = useState(false);
  const onScreen = useRef(true);
  const timer = useRef<number | undefined>(undefined);

  function setAnimations(play: boolean) {
    for (const a of animations.current) {
      if (play) a.play();
      else a.pause();
    }
  }

  function settleNow() {
    window.clearTimeout(timer.current);
    setOn(false);
    setAnimations(false);
  }

  /** Called on every hover/focus/drag signal; pass `hold` false when the interaction ends. */
  function pulse(hold: boolean) {
    if (!onScreen.current || document.hidden) return;
    window.clearTimeout(timer.current);
    setOn(true);
    setAnimations(true);
    if (!hold) {
      timer.current = window.setTimeout(() => {
        // Let the fade-out (600 ms) finish before pausing the particles.
        setOn(false);
        timer.current = window.setTimeout(() => setAnimations(false), 650);
      }, SETTLE_MS - 650);
    }
  }

  // Build the particles' animations once (skipped under reduced motion; CSS also hides them).
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anims: Animation[] = [];
    dotRefs.current.forEach((el, i) => {
      if (!el || !el.animate) return;
      const rise = 5 + frac(i * 0.37) * 5;
      const a = el.animate(
        [
          { transform: `translate3d(0, ${rise}px, 0)`, opacity: 0 },
          { opacity: "var(--peak, 0.6)", offset: 0.5 },
          { transform: `translate3d(0, ${-rise}px, 0)`, opacity: 0 },
        ],
        {
          duration: 1100 + frac(i * 0.61) * 900,
          delay: -frac(i * 0.83) * 1500,
          iterations: Infinity,
          easing: "ease-in-out",
        },
      );
      a.pause();
      anims.push(a);
    });
    animations.current = anims;
    return () => {
      anims.forEach((a) => a.cancel());
      animations.current = [];
    };
  }, []);

  // Pause when off-screen or the tab is hidden.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(([entry]) => {
      onScreen.current = entry.isIntersecting;
      if (!entry.isIntersecting) settleNow();
    });
    io.observe(root);
    const vis = () => document.hidden && settleNow();
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      window.clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visibleDots = 6 + index * 6;
  const peak = [0.4, 0.55, 0.75, 0.95][index];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="label-mono text-fg-muted">
          What&apos;s this about?
        </label>
        <span className="morph morph--start text-sm font-medium text-fg" aria-hidden="true">
          {CONTACT_INTENTS.map((k) => (
            <span key={k} data-active={k === value}>
              {INTENT_META[k].label}
            </span>
          ))}
        </span>
      </div>

      <div
        ref={rootRef}
        className="intent-slider"
        style={{ "--pct": pct, "--s": index, "--peak": peak } as React.CSSProperties}
        onPointerEnter={() => pulse(true)}
        onPointerLeave={() => pulse(false)}
      >
        <div className="intent-slider__rail" aria-hidden="true">
          <div className="intent-slider__track" />
          <div className="intent-slider__fill">
            <div className="intent-slider__dots" data-on={on}>
              {Array.from({ length: MAX_DOTS }, (_, i) => (
                <span
                  key={i}
                  ref={(el) => {
                    dotRefs.current[i] = el;
                  }}
                  className="intent-slider__dot"
                  style={{
                    left: `${frac(i * 0.618 + 0.07) * 100}%`,
                    top: `${20 + frac(i * 0.382 + 0.31) * 60}%`,
                    visibility: i < visibleDots ? "visible" : "hidden",
                  }}
                />
              ))}
            </div>
          </div>
          {CONTACT_INTENTS.map((k, i) => (
            <span
              key={k}
              className="intent-slider__tick"
              data-passed={i <= index}
              style={{ left: `${(i / (CONTACT_INTENTS.length - 1)) * 100}%` }}
            />
          ))}
        </div>
        <input
          id={id}
          type="range"
          min={0}
          max={CONTACT_INTENTS.length - 1}
          step={1}
          value={index}
          className="intent-slider__input"
          aria-valuetext={label}
          onChange={(e) => {
            onChange(CONTACT_INTENTS[Number(e.target.value)]);
            pulse(true);
          }}
          onFocus={() => pulse(true)}
          onBlur={() => pulse(false)}
          onPointerDown={() => pulse(true)}
          onPointerUp={() => pulse(false)}
        />
      </div>

      {/* Clickable stop labels (mouse convenience; the range above is the accessible control). */}
      <div className="relative hidden h-4 sm:block" aria-hidden="true">
        {CONTACT_INTENTS.map((k, i) => {
          const last = CONTACT_INTENTS.length - 1;
          return (
            <button
              key={k}
              type="button"
              tabIndex={-1}
              onClick={() => {
                onChange(k);
                pulse(false);
              }}
              className={cn(
                "absolute top-0 text-xs whitespace-nowrap transition-colors duration-(--dur-fast) ease-(--ease-out) hover:text-fg",
                i === index ? "text-fg" : "text-fg-faint",
              )}
              style={{
                left: `${(i / last) * 100}%`,
                translate: i === 0 ? "0" : i === last ? "-100%" : "-50%",
              }}
            >
              {INTENT_META[k].label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
