"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/**
 * False while the server draws the page and while the browser hydrates it, true after:
 * for anything that asks the browser what it can do (navigator.share, a service worker),
 * so the first render matches the server's HTML.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(never, () => true, () => false);
}
