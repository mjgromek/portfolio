"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Source = { src: string; type: string };

/**
 * Muted clip (keep it under 8 s) that plays once each time it enters view, holds its last frame, and
 * pauses off-screen. Never loops (no forever-animation in peripheral vision); a Replay button and
 * hover/focus replay it after it ends.
 * Under prefers-reduced-motion it renders the poster image and never plays.
 * The fixed aspect ratio reserves space, so there is no layout shift.
 */
export function InViewVideo({
  sources,
  poster,
  width,
  height,
  label,
  className = "",
}: {
  sources: Source[];
  poster: string;
  width: number;
  height: number;
  /** Accessible description of what the clip shows. */
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(true); // poster-first until we know
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const play = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.currentTime = 0;
    setEnded(false);
    void el.play().catch(() => {});
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const onEnded = () => setEnded(true);
    el.addEventListener("ended", onEnded);
    const io = new IntersectionObserver(
      ([entry]) => {
        // Entering view (first time or again) plays from the start; leaving pauses.
        if (entry.isIntersecting) play();
        else el.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.removeEventListener("ended", onEnded);
    };
  }, [reduced, play]);

  if (reduced) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={poster} alt={label} width={width} height={height} className={`block h-auto w-full ${className}`} style={{ aspectRatio: `${width} / ${height}` }} />;
  }

  return (
    <div
      className="group relative"
      onMouseEnter={() => ended && play()}
      onFocus={() => ended && play()}
    >
      <video
        ref={ref}
        muted
        playsInline
        preload="metadata"
        poster={poster}
        aria-label={label}
        width={width}
        height={height}
        className={`block h-auto w-full ${className}`}
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        {sources.map((s) => (
          <source key={s.src} src={s.src} type={s.type} />
        ))}
      </video>
      <button
        type="button"
        onClick={play}
        aria-label={`Replay: ${label}`}
        className={`absolute bottom-3 right-3 rounded-md border border-white/15 bg-black/70 px-3 py-1.5 text-sm text-white transition-opacity duration-[var(--dur-fast,180ms)] focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-white group-hover:opacity-100 ${ended ? "opacity-100" : "opacity-0"}`}
      >
        Replay
      </button>
    </div>
  );
}
