"use client";

/**
 * Mobile sheet menu (below `sm`). A Radix Dialog restyled as a sheet that drops from the top edge,
 * where the pill lives. Picking a section closes the sheet first, then scrolls once it has gone
 * (onCloseAutoFocus), so the scroll lock is released and focus lands on the section, not the trigger.
 */

import { SearchIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { useEffect, useRef, useState } from "react";

import { Todo } from "@/components/ui/todo";
import { isTodo, profile } from "@/content/profile";
import { openPalette } from "@/lib/events";
import { cn } from "@/lib/utils";

import { navLinks } from "./nav-links";
import styles from "./nav.module.css";
import { useSectionLink } from "./use-section-link";

const SM = "(min-width: 640px)";

const rowClass =
  "flex h-12 items-center justify-between rounded-xl px-3 text-lg text-fg transition-colors duration-(--dur-fast) active:bg-surface-2";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pending = useRef<(() => void) | null>(null);
  const onSectionClick = useSectionLink();

  // Rotating a tablet past `sm` shows the inline links: close the sheet instead of stranding it.
  useEffect(() => {
    const mq = window.matchMedia(SM);
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const closeThen = (go: () => void) => {
    pending.current = go;
    setOpen(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="inline-flex h-8 items-center rounded-full border border-hairline px-3.5 text-sm text-fg-muted transition-[color,transform] duration-(--dur-fast) ease-(--ease-out) active:scale-[0.97] sm:hidden">
        Menu
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={cn(styles.overlay, "fixed inset-0 z-50 bg-black/60")} />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            styles.sheet,
            "edge-highlight fixed inset-x-3 top-3 z-50 rounded-card border border-hairline bg-surface-1 p-2 outline-none",
          )}
          onCloseAutoFocus={(event) => {
            const go = pending.current;
            if (!go) return;
            pending.current = null;
            event.preventDefault();
            go();
          }}
        >
          <div className="flex items-center justify-between py-1.5 pr-1.5 pl-3">
            <Dialog.Title className="text-sm font-medium text-fg">{profile.name}</Dialog.Title>
            <Dialog.Close className="inline-flex size-8 items-center justify-center rounded-full text-fg-muted transition-[color,transform] duration-(--dur-fast) ease-(--ease-out) active:scale-[0.97]">
              <XIcon className="size-4" aria-hidden />
              <span className="sr-only">Close menu</span>
            </Dialog.Close>
          </div>
          <nav aria-label="Menu" className="mt-2">
            <ul className="flex flex-col">
              {navLinks.map((l, i) => (
                <li key={l.id}>
                  <Link
                    href={`/#${l.id}`}
                    className={rowClass}
                    onClick={(e) => {
                      onSectionClick(e, l.id, closeThen);
                      // Off the home page the link navigates; just close.
                      if (!e.defaultPrevented) setOpen(false);
                    }}
                  >
                    {l.label}
                    <span aria-hidden className="font-mono text-xs text-fg-faint tabular">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </Link>
                </li>
              ))}
              <li>
                {isTodo(profile.cv) ? (
                  <Todo note="CV link" className="mx-3 my-2" />
                ) : (
                  <a href={profile.cv.href} className={rowClass}>
                    CV
                    <span aria-hidden className="font-mono text-xs text-fg-faint">
                      PDF
                    </span>
                  </a>
                )}
              </li>
            </ul>
          </nav>
          <button
            type="button"
            onClick={() => closeThen(openPalette)}
            className="mt-2 flex h-11 w-full items-center justify-between rounded-xl border border-hairline px-3 font-mono text-xs text-fg-muted transition-colors duration-(--dur-fast) active:bg-surface-2"
          >
            Search and actions
            <SearchIcon className="size-3.5" aria-hidden />
          </button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
