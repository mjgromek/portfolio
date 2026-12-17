import type { Ref, RefCallback } from "react";

import { createCn } from "cn/config";

/**
 * Class merge with our design tokens registered. Without this, `cn("text-h2 text-fg")` drops
 * `text-h2`: the merger reads unknown `text-*` classes as colours, so the later colour wins.
 */
export const cn = createCn({
  extend: {
    theme: { radius: ["card", "cell"] },
    classGroups: { "font-size": [{ text: ["display", "h2", "body", "label"] }] },
  },
});

/**
 * Merge several refs (object or callback) into one callback ref.
 * React 19 semantics: we always return a cleanup, so on detach React calls it (not ref(null));
 * the cleanup runs each callback's own cleanup, or calls it with null, and clears object refs.
 */
export function composeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (node) => {
    const detach = refs.map((ref) => {
      if (typeof ref === "function") {
        const cleanup = ref(node);
        return typeof cleanup === "function" ? cleanup : () => ref(null);
      }
      if (ref) {
        ref.current = node;
        return () => {
          ref.current = null;
        };
      }
      return () => {};
    });
    return () => detach.forEach((fn) => fn());
  };
}
