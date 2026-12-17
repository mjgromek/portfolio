"use client";

/**
 * Nav: Day 1 STUB by the lead. Owner: hero-motion (PLAN.md §5.1).
 * To build: floating pill that compacts on scroll down / returns on scroll up, mobile sheet menu.
 */

import Link from "next/link";

import { Todo } from "@/components/ui/todo";
import { isTodo, profile } from "@/content/profile";
import { openPalette } from "@/lib/events";

const links = [
  { href: "/#work", label: "Work" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
] as const;

export function Nav() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-40 flex justify-center px-4">
      <nav
        aria-label="Primary"
        className="edge-highlight pointer-events-auto flex items-center gap-1 rounded-full border border-hairline bg-surface-1/90 p-1.5 pl-4"
      >
        <Link href="/" className="mr-2 text-sm font-medium text-fg">
          {profile.name}
        </Link>
        <ul className="hidden items-center gap-1 sm:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="rounded-full px-3 py-1.5 text-sm text-fg-muted transition-colors duration-(--dur-fast) hover:text-fg"
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            {isTodo(profile.cv) ? (
              <Todo inline note="CV link" className="mx-2" />
            ) : (
              <a href={profile.cv.href} className="rounded-full px-3 py-1.5 text-sm text-fg-muted hover:text-fg">
                CV
              </a>
            )}
          </li>
        </ul>
        <button
          type="button"
          onClick={openPalette}
          className="ml-1 inline-flex h-8 items-center gap-1 rounded-full border border-hairline px-3 font-mono text-xs text-fg-muted transition-colors duration-(--dur-fast) hover:text-fg"
        >
          <span className="sr-only">Open command palette, </span>
          <kbd className="font-mono">⌘K</kbd>
        </button>
      </nav>
    </header>
  );
}
