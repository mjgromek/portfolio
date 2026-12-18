"use client";

/**
 * ⌘K palette (PLAN.md §5): the always-mounted part. Owns the open state, the ⌘K / Ctrl+K shortcut
 * and `openPalette()` from the event bus, and loads the dialog (cmdk + its items) on first open,
 * so none of it is in the home page's first-load JavaScript (mobile Lighthouse budget).
 */

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import { useAppEvent } from "@/lib/events";

const CommandPaletteDialog = dynamic(() => import("./command-palette-dialog"), { ssr: false });

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  // Mount the dialog only once it has been asked for; after that it stays mounted so closing animates.
  const [wanted, setWanted] = useState(false);

  const show = (next: boolean | ((o: boolean) => boolean)) => {
    setWanted(true);
    setOpen(next);
  };

  useAppEvent("palette:open", () => show(true));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        setWanted(true);
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return wanted ? <CommandPaletteDialog open={open} onOpenChange={setOpen} /> : null;
}
