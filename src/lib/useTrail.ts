"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { canGoBack, parentOf, step } from "@/lib/nav";
import { NAV_KEY } from "@/lib/prefsCookie";

/**
 * The tab's trail of pages (see nav.ts) and the back button's action: back when the
 * page before was ours, otherwise up to the parent page. Used once, in Shell.
 */
const KEY = "garnish:trail";

function read(): string[] {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function write(trail: string[]) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(trail));
  } catch {}
}

// set by the browser's back/forward (popstate) and by an "up" from the back button
let poppedTo: string | null = null;
let upTo: string | null = null;

export function useTrail() {
  const path = usePathname();
  const router = useRouter();
  const first = useRef(true);

  useEffect(() => {
    const onPop = () => {
      poppedTo = window.location.pathname;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    let trail: string[];
    if (first.current) {
      // a fresh visit (a link from outside, a typed address) starts a new trail; a reload keeps it
      first.current = false;
      const nav = performance.getEntriesByType?.("navigation")[0] as PerformanceNavigationTiming | undefined;
      let type = nav?.type ?? "navigate";
      try {
        // the boot script reloaded once to bring the cookie up to date: go by the visit it replaced
        const was = sessionStorage.getItem(NAV_KEY);
        if (was) type = was as NavigationTimingType;
        sessionStorage.removeItem(NAV_KEY);
      } catch {}
      trail = step(type !== "navigate" ? read() : [], path, type === "back_forward");
    } else if (upTo === path) {
      // gone up, not back: the page we left is not behind this one
      trail = [path];
    } else {
      trail = step(read(), path, poppedTo === path);
    }
    poppedTo = null;
    upTo = null;
    write(trail);
  }, [path]);

  const parent = parentOf(path);
  const back = useCallback(() => {
    if (canGoBack(read())) router.back();
    else if (parent) {
      upTo = parent;
      router.push(parent);
    }
  }, [router, parent]);

  return { parent, back };
}
