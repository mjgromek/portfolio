"use client";

import { usePathname } from "next/navigation";
import { useCallback } from "react";

import { scrollToId } from "@/lib/motion/scroll";

/**
 * On the home page, "/#work" links scroll with scrollToId (Lenis, nav offset, focus moves to the
 * section) instead of jumping. Elsewhere, or with a modifier key, the link navigates normally.
 */
export function useSectionLink() {
  const pathname = usePathname();
  const onHome = pathname === "/";

  return useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, id: string, after?: (go: () => void) => void) => {
      if (!onHome || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      const go = () => {
        scrollToId(id);
        if (id !== "top") window.history.replaceState(null, "", `#${id}`);
        else window.history.replaceState(null, "", window.location.pathname);
      };
      if (after) after(go);
      else go();
    },
    [onHome],
  );
}
