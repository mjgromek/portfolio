"use client";

/** Day 1 stub. Owner: ai-contact (adds the morphing ✓ "Copied" state). */

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { copyEmail } from "@/lib/events";

export function CopyEmailButton() {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="primary"
      onClick={async () => {
        const ok = await copyEmail("contact");
        if (!ok) return;
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      }}
    >
      {copied ? "Copied" : "Copy email"}
    </Button>
  );
}
