"use client";

import { useEffect, useRef } from "react";

/** The study's h1. Receives focus on arrival (PLAN.md §4.4) without scrolling or a focus ring. */
export function CaseTitle({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <h1
      ref={ref}
      tabIndex={-1}
      className="max-w-[20ch] text-[clamp(34px,5.2vw,64px)] leading-[1.02] font-[540] tracking-[-0.035em] text-fg outline-none"
    >
      {children}
    </h1>
  );
}
