"use client";

import { useEffect, useRef, useState } from "react";

type Source = { src: string; type: string };

/**
 * Muted looping clip (keep it under 8 s) that plays only while in view and pauses off-screen.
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

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  if (reduced) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={poster} alt={label} width={width} height={height} className={`block h-auto w-full ${className}`} style={{ aspectRatio: `${width} / ${height}` }} />;
  }

  return (
    <video
      ref={ref}
      muted
      loop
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
  );
}
