"use client";

/**
 * Contact intent slider (PLAN.md §4.5), modelled on the ChatGPT "effort" control.
 * A native <input type="range"> (4 stops) is the invisible interaction layer, so keyboard, touch,
 * aria-valuetext and form semantics are the browser's. What you see is drawn by the engine in
 * ./intent-slider-engine: a spring-driven pill thumb and a canvas dot lattice that lights up toward
 * the left in the accent, denser and brighter by stop, with a short burst on the top stop.
 */

import { useEffect, useRef } from "react";

import { CONTACT_INTENTS, type ContactIntent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

import { INTENT_META } from "./intent-meta";
import { createSliderEngine, type SliderEngine } from "./intent-slider-engine";
import "./intent-slider.css";

const LAST = CONTACT_INTENTS.length - 1;
const CANVAS_PAD = 40;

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
  const label = INTENT_META[value].label;

  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const engine = useRef<SliderEngine | null>(null);
  const dragging = useRef(false);
  const indexRef = useRef(index);
  const prevIndex = useRef(index);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const canvas = canvasRef.current;
    const thumb = thumbRef.current;
    if (!root || !track || !canvas || !thumb) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const eng = createSliderEngine({
      track,
      canvas,
      thumb,
      stops: CONTACT_INTENTS.length,
      initial: indexRef.current,
      reduced,
    });
    engine.current = eng;

    // Pause off-screen and in hidden tabs.
    let onScreen = true;
    const sync = () => eng.setPaused(document.hidden || !onScreen);
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(root);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      eng.destroy();
      engine.current = null;
    };
  }, []);

  // Follow value changes that did not come from a drag (keys, end labels), and fire the arrival burst.
  useEffect(() => {
    indexRef.current = index;
    const eng = engine.current;
    if (!eng) return;
    eng.setStop(index);
    const prev = prevIndex.current;
    prevIndex.current = index;
    if (index === LAST && prev !== LAST) {
      const t = window.setTimeout(() => eng.burst(), dragging.current ? 0 : 150);
      return () => window.clearTimeout(t);
    }
  }, [index]);

  function setPressed(on: boolean) {
    if (rootRef.current) rootRef.current.dataset.press = String(on);
  }

  return (
    <div
      ref={rootRef}
      className="intent-slider rounded-xl border border-hairline bg-surface-1 p-4 sm:p-5"
      data-top={index === LAST}
      data-press="false"
      style={{ "--s": index } as React.CSSProperties}
      onPointerEnter={() => engine.current?.excite()}
      onPointerLeave={() => !dragging.current && engine.current?.release()}
    >
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm text-fg-muted">
          What&apos;s this about?
        </label>
        <span className="morph roll text-sm font-semibold text-accent" aria-hidden="true">
          {CONTACT_INTENTS.map((k, i) => (
            <span key={k} data-pos={i < index ? "before" : i > index ? "after" : "active"}>
              {INTENT_META[k].label}
            </span>
          ))}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-fg-faint" aria-hidden="true">
        {[0, LAST].map((i) => (
          <button
            key={i}
            type="button"
            tabIndex={-1}
            onClick={() => {
              onChange(CONTACT_INTENTS[i]);
              engine.current?.excite();
              engine.current?.release();
            }}
            className={cn(
              "-mx-1 px-1 py-0.5 transition-colors duration-(--dur-fast) ease-(--ease-out) hover:text-fg",
              index === i && "text-fg-muted",
            )}
          >
            {INTENT_META[CONTACT_INTENTS[i]].label}
          </button>
        ))}
      </div>

      <div className="intent-slider__control">
        <div ref={trackRef} className="intent-slider__track" aria-hidden="true">
          <canvas
            ref={canvasRef}
            className="intent-slider__canvas"
            style={{ inset: -CANVAS_PAD, width: `calc(100% + ${CANVAS_PAD * 2}px)`, height: `calc(100% + ${CANVAS_PAD * 2}px)` }}
          />
          <span ref={thumbRef} className="intent-slider__thumb">
            <i />
          </span>
        </div>
        <input
          id={id}
          type="range"
          min={0}
          max={LAST}
          step={1}
          value={index}
          className="intent-slider__input"
          aria-valuetext={label}
          onChange={(e) => {
            onChange(CONTACT_INTENTS[Number(e.target.value)]);
            if (!dragging.current) {
              engine.current?.excite();
              engine.current?.release();
            }
          }}
          onFocus={() => engine.current?.excite()}
          onBlur={() => engine.current?.release()}
          onPointerDown={(e) => {
            dragging.current = true;
            setPressed(true);
            engine.current?.excite();
            engine.current?.beginDrag(e.clientX);
          }}
          onPointerMove={(e) => dragging.current && engine.current?.dragTo(e.clientX)}
          onPointerUp={(e) => {
            if (!dragging.current) return;
            dragging.current = false;
            setPressed(false);
            engine.current?.endDrag(Number(e.currentTarget.value));
            engine.current?.release();
          }}
          onPointerCancel={(e) => {
            dragging.current = false;
            setPressed(false);
            engine.current?.endDrag(Number(e.currentTarget.value));
            engine.current?.release();
          }}
        />
      </div>

      <div className="intent-slider__ticks" aria-hidden="true">
        {CONTACT_INTENTS.map((k, i) => (
          <span
            key={k}
            data-passed={i <= index}
            style={{ left: `calc(8px + (100% - 16px) * ${i / LAST})` }}
          />
        ))}
      </div>
    </div>
  );
}
