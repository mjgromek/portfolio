"use client";

import { Button } from "@/components/ui/button";
import { openChat } from "@/lib/events";

/** Day 1 stub. Owner: hero-motion. */
export function HeroSecondaryCta() {
  return (
    <Button variant="outline" onClick={() => openChat(undefined, "hero")}>
      Ask my CV
    </Button>
  );
}
