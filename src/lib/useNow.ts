"use client";

import { useEffect, useState } from "react";

/**
 * The visitor's clock, ticking every `every` ms: null while the server draws the page and while the
 * browser hydrates it (the server cannot know the visitor's time zone), the local time after.
 */
export function useNow(every = 1000): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), every);
    return () => clearInterval(id);
  }, [every]);
  return now;
}
