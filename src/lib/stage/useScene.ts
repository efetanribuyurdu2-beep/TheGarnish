"use client";

import { useEffect } from "react";
import { setScene, type StageScene } from "@/lib/stage/store";

/** What this page puts on the bar. `key` says when it changed; leaving the page clears the bar. */
export function useScene(make: () => StageScene | null, key: string) {
  useEffect(() => {
    setScene(make());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => () => setScene(null), []);
}
