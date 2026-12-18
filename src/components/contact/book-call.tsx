"use client";

/**
 * Cal.com popup (PLAN.md §5.8). The embed loads lazily: only on first intent (hover, focus, or the
 * slider reaching Freelance via `warm`) or on click. Dark theme, Iris accent. Link comes from
 * NEXT_PUBLIC_CAL_LINK (e.g. "username/intro"); unset renders a TODO placeholder.
 */

import { useEffect, useRef } from "react";

import { Todo } from "@/components/ui/todo";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const CAL_LINK = process.env.NEXT_PUBLIC_CAL_LINK;
const BRAND = "#8b8bff"; // --accent-iris; Cal wants a literal colour

let calReady: Promise<(...args: unknown[]) => void> | undefined;
function loadCal() {
  calReady ??= import("@calcom/embed-react").then(async ({ getCalApi }) => {
    const cal = (await getCalApi()) as unknown as (...args: unknown[]) => void;
    cal("ui", {
      theme: "dark",
      hideEventTypeDetails: false,
      cssVarsPerTheme: { dark: { "cal-brand": BRAND } },
    });
    return cal;
  });
  return calReady;
}

/** Opens the Cal.com modal (⌘K action). Returns false when no link is configured. */
export async function openBookCall(): Promise<boolean> {
  if (!CAL_LINK) return false;
  const cal = await loadCal();
  cal("modal", { calLink: CAL_LINK, config: { theme: "dark", layout: "month_view" } });
  track("cal_opened");
  return true;
}

export function BookCall({
  children,
  className,
  warm = false,
}: {
  children: React.ReactNode;
  className?: string;
  /** Preload the embed (set when the visitor shows intent, e.g. the slider is on Freelance). */
  warm?: boolean;
}) {
  const warmed = useRef(false);
  const preload = () => {
    if (!CAL_LINK || warmed.current) return;
    warmed.current = true;
    void loadCal();
  };

  useEffect(() => {
    if (warm) preload();
  }, [warm]);

  if (!CAL_LINK) return <Todo inline note="Set NEXT_PUBLIC_CAL_LINK (Cal.com username/event) to enable booking" />;

  return (
    <button
      type="button"
      data-cursor="Book"
      onPointerEnter={preload}
      onFocus={preload}
      onClick={async () => {
        await openBookCall();
      }}
      className={cn(
        "rounded-sm text-sm text-fg underline decoration-hairline underline-offset-4 transition-colors duration-(--dur-fast) ease-(--ease-out) hover:decoration-fg",
        className,
      )}
    >
      {children}
    </button>
  );
}
