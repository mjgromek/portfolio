"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/**
 * An inline script that exists only in the server HTML (where the browser runs it during parsing).
 * Hydration adopts the server's <script> node (no warning); right after, the client snapshot drops
 * it (it has already run). On client-only renders (navigating back home) nothing is created, so
 * React never logs "Encountered a script tag while rendering React component".
 */
export function FirstLoadScript({ html }: { html: string }) {
  const serverPass = useSyncExternalStore(
    noopSubscribe,
    () => false,
    () => true,
  );
  return serverPass ? <script dangerouslySetInnerHTML={{ __html: html }} /> : null;
}
