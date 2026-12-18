"use client";

/**
 * ⌘K palette (PLAN.md §5). Opens with ⌘K / Ctrl+K and `openPalette()` from the event bus.
 * Navigate (sections, case studies) · Actions (copy email, CV, book a call) · Links.
 * Open/close motion is the shared Dialog's (scale 0.96 → 1 + fade); nothing else animates.
 */

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { openBookCall } from "@/components/contact/book-call";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { featured, isTodo, profile, type SectionId } from "@/content/profile";
import { track } from "@/lib/analytics";
import { copyEmail, useAppEvent } from "@/lib/events";
import { scrollToId } from "@/lib/motion/scroll";

const SECTIONS: { id: SectionId; label: string }[] = [
  { id: "top", label: "Top" },
  { id: "work", label: "Work" },
  { id: "activity", label: "Activity" },
  { id: "experience", label: "Experience" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

const CASE_STUDIES = featured.filter((f) => f.href.startsWith("/work/"));

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useAppEvent("palette:open", () => setOpen(true));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /** Close first, then act once the dialog has handed focus back, so the action's own focus wins. */
  function run(action: () => void) {
    setOpen(false);
    window.setTimeout(action, 160);
  }

  function goSection(id: SectionId) {
    if (pathname === "/") scrollToId(id, { instant: true });
    else router.push(`/#${id}`);
  }

  const linkedin = isTodo(profile.linkedin) ? null : profile.linkedin;

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <Command>
        <CommandInput placeholder="Search sections, projects, actions…" />
        <CommandList>
          <CommandEmpty>Nothing matches.</CommandEmpty>

          <CommandGroup heading="Navigate">
            {SECTIONS.map((s) => (
              <CommandItem key={s.id} value={`section ${s.label}`} onSelect={() => run(() => goSection(s.id))}>
                {s.label}
              </CommandItem>
            ))}
            {CASE_STUDIES.map((p) => (
              <CommandItem
                key={p.slug}
                value={`case study ${p.title} ${p.repo}`}
                onSelect={() => run(() => router.push(p.href))}
              >
                {p.title}
                <CommandShortcut>case study</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandGroup heading="Actions">
            <CommandItem value="action copy email" onSelect={() => run(() => void copyEmail("palette"))}>
              Copy email
            </CommandItem>
            {!isTodo(profile.cv) ? (
              <CommandItem
                value="action download cv resume"
                onSelect={() =>
                  run(() => {
                    track("cv_download", { from: "palette" });
                    const a = document.createElement("a");
                    a.href = (profile.cv as { href: string }).href;
                    a.download = "";
                    a.click();
                  })
                }
              >
                Download CV
              </CommandItem>
            ) : null}
            <CommandItem
              value="action book a call cal"
              onSelect={() =>
                run(async () => {
                  if (!(await openBookCall())) goSection("contact");
                })
              }
            >
              Book a call
            </CommandItem>
          </CommandGroup>

          <CommandGroup heading="Links">
            <CommandItem value="link github" onSelect={() => run(() => window.open(profile.github.text, "_blank", "noopener"))}>
              GitHub
            </CommandItem>
            {linkedin ? (
              <CommandItem value="link linkedin" onSelect={() => run(() => window.open(linkedin, "_blank", "noopener"))}>
                LinkedIn
              </CommandItem>
            ) : null}
            <CommandItem value="link email mailto" onSelect={() => run(() => (window.location.href = `mailto:${profile.email.text}`))}>
              Email
              <CommandShortcut>{profile.email.text}</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
