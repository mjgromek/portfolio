"use client";

/**
 * /lab harness: the prototype skill's picker (PICKER.md, verbatim markup, CSS and behaviour)
 * switches hero LAYOUT; a second chrome pill toggles accent and headline (also ?accent=&headline=).
 * Keys: 1–2 / ←→ layout · R replay · A accent · H headline. Nothing in production imports this.
 */

import "./picker.css";
import "./lab.css";

import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { profile } from "@/content/profile";

import { Anchored } from "./variants/anchored";
import { Centered } from "./variants/centered";

const VARIANTS = [
  { name: "Centered", Comp: Centered },
  { name: "Anchored", Comp: Anchored },
] as const;

const ACCENTS = [
  { id: "signal", label: "Signal", swatch: "#3ddc97" },
  { id: "iris", label: "Iris", swatch: "#8b8bff" },
  { id: "ember", label: "Ember", swatch: "#ff6a3d" },
] as const;
type AccentId = (typeof ACCENTS)[number]["id"];

function intParam(v: string | null, max: number): number {
  const n = Number.parseInt(v ?? "", 10);
  return n >= 1 && n <= max ? n - 1 : 0;
}

export function LabHarness({ nav, below }: { nav: ReactNode; below: ReactNode }) {
  const params = useSearchParams();
  const [current, setCurrent] = useState(() => intParam(params.get("v"), VARIANTS.length));
  const [accent, setAccent] = useState<AccentId>(
    () => ACCENTS.find((a) => a.id === params.get("accent"))?.id ?? "signal",
  );
  const [headline, setHeadline] = useState(() => intParam(params.get("headline"), 3));
  const [replays, setReplays] = useState(0);

  const pickerRef = useRef<HTMLElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Highlight follows the active item (measured, no animation until data-ready).
  useLayoutEffect(() => {
    const move = () => {
      const el = itemRefs.current[current];
      const hl = highlightRef.current;
      if (!el || !hl) return;
      hl.style.width = `${el.offsetWidth}px`;
      hl.style.transform = `translateX(${el.offsetLeft}px)`;
    };
    move();
    window.addEventListener("resize", move);
    return () => window.removeEventListener("resize", move);
  }, [current]);

  // Enable the slide only after first paint, so load doesn't animate.
  useEffect(() => {
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => pickerRef.current?.setAttribute("data-ready", "")),
    );
    return () => cancelAnimationFrame(id);
  }, []);

  // Persist the selection in the URL.
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("v", String(current + 1));
    url.searchParams.set("accent", accent);
    url.searchParams.set("headline", String(headline + 1));
    window.history.replaceState(null, "", url);
  }, [current, accent, headline]);

  // Accent lives on <html> so the whole page (nav, focus rings, grid) follows it.
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.accent = accent;
    return () => {
      html.dataset.accent = "signal";
    };
  }, [accent]);

  // Keyboard contract from PICKER.md, plus A / H for the toggles.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number.parseInt(e.key, 10);
      if (n >= 1 && n <= VARIANTS.length) setCurrent(n - 1);
      else if (e.key === "ArrowRight") setCurrent((c) => (c + 1) % VARIANTS.length);
      else if (e.key === "ArrowLeft") setCurrent((c) => (c - 1 + VARIANTS.length) % VARIANTS.length);
      else if (e.key === "r" || e.key === "R") setReplays((r) => r + 1);
      else if (e.key === "a" || e.key === "A")
        setAccent((a) => ACCENTS[(ACCENTS.findIndex((x) => x.id === a) + 1) % ACCENTS.length].id);
      else if (e.key === "h" || e.key === "H") setHeadline((h) => (h + 1) % 3);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const { Comp } = VARIANTS[current];
  const copy = profile.heroOptions[headline];

  return (
    <>
      {nav}
      <main id="main" tabIndex={-1}>
        {/* Keyed re-mount: switching or replaying re-runs the entrance (PICKER.md contract). */}
        <Comp key={`${current}-${headline}-${replays}`} copy={copy} />
        {below}
      </main>

      <aside className="lab-controls" aria-label="Accent and headline">
        {ACCENTS.map((a) => (
          <button key={a.id} type="button" aria-pressed={accent === a.id} onClick={() => setAccent(a.id)}>
            <span className="swatch" style={{ background: a.swatch }} aria-hidden />
            {a.label}
          </button>
        ))}
        <span className="divider" aria-hidden />
        {profile.heroOptions.map((h, i) => (
          <button
            key={h.id}
            type="button"
            aria-pressed={headline === i}
            aria-label={`H${h.id}, headline: ${h.line1}`}
            onClick={() => setHeadline(i)}
          >
            H{h.id}
          </button>
        ))}
      </aside>

      <nav ref={pickerRef} className="proto-picker" aria-label="Prototype variants">
        <span ref={highlightRef} className="proto-picker-highlight" aria-hidden="true" />
        {VARIANTS.map((v, i) => (
          <button
            key={v.name}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className="proto-picker-item"
            data-active={i === current ? "" : undefined}
            aria-current={i === current ? "true" : undefined}
            onClick={() => setCurrent(i)}
          >
            {v.name}
          </button>
        ))}
        <span className="proto-picker-divider" aria-hidden="true" />
        <button
          className="proto-picker-item proto-picker-replay"
          aria-label="Replay animation (R)"
          onClick={() => setReplays((r) => r + 1)}
        >
          ↻
        </button>
      </nav>
    </>
  );
}
