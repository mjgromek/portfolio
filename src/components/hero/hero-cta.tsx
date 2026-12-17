"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { copyEmail } from "@/lib/events";

/** Day 1 stub. Owner: hero-motion. Copies the email and sends the grid check-in wave. */
export function HeroSecondaryCta() {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="outline"
      onClick={async () => {
        if (!(await copyEmail("hero"))) return;
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      }}
    >
      {copied ? "Copied" : "Copy email"}
    </Button>
  );
}
