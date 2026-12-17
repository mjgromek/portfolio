import type { Ref, RefCallback } from "react";

export { cn } from "cn";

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
