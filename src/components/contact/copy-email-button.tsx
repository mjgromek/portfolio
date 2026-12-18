"use client";

/** Big copy-email CTA. The label morphs to ✓ "Copied" in a shared grid cell, so the width never changes. */

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { copyEmail } from "@/lib/events";

import "./intent-slider.css";

export function CopyEmailButton({ from = "contact" }: { from?: "hero" | "contact" | "palette" }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <Button
      variant="primary"
      data-cursor="Copy"
      onClick={async () => {
        const ok = await copyEmail(from);
        if (!ok) return;
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 1800);
      }}
    >
      <span className="morph" aria-hidden="true">
        <span data-active={!copied}>Copy email</span>
        <span data-active={copied}>✓ Copied</span>
      </span>
      <span className="sr-only" role="status">
        {copied ? "Email copied" : "Copy email"}
      </span>
    </Button>
  );
}
