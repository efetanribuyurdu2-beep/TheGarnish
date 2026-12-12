"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { count, countingOn, countView, setContext, setCounting, startCounting } from "@/lib/count";
import { usePrefs } from "@/lib/prefs";

/**
 * Counting (roadmap 0.6), mounted once in Shell: starts it, counts each page, and what changes in the
 * visitor's preferences that says something: a journey to another world, 0% on or off, a drink saved,
 * an Atelier signature made. Everything else is counted where it happens (src/lib/count.ts).
 */
export function Counter() {
  const { ready, world, lang, zero, favourites, creations } = usePrefs();
  const path = usePathname();

  useEffect(() => startCounting(), []);
  useEffect(() => setContext({ world: world ?? undefined, lang, zero }), [world, lang, zero]);
  // pages once the visitor's own preferences are read, so the world and 0% are theirs
  useEffect(() => {
    if (ready) countView(path);
  }, [ready, path]);

  // what changes after that is the visitor's doing (before it, localStorage filling in)
  const was = useRef<{ world: typeof world; zero: boolean; favs: Set<string>; made: number } | null>(null);
  useEffect(() => {
    if (!ready) return;
    const before = was.current;
    was.current = { world, zero, favs: new Set(favourites), made: creations.length };
    if (!before) return;
    if (world && world !== before.world) count("travel", { d: world, ...(before.world ? { x: before.world } : {}) });
    if (zero !== before.zero) count("zero", { d: zero ? "on" : "off" });
    for (const id of favourites) if (!before.favs.has(id)) count("fav", { d: id.startsWith("my-") || id.startsWith("shared-") ? "own" : id });
    if (creations.length > before.made) count("create", { d: creations[creations.length - 1]?.root });
  }, [ready, world, zero, favourites, creations]);

  return null;
}

/** The footer's line: how visits are counted, and a switch for this device. */
export function CountNote() {
  const { t } = usePrefs();
  // known only in the browser: the switch shows once the page has woken up
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => setOn(countingOn()), []);
  return (
    <p className="count-note">
      {on === false ? t("countOffNote") : t("countNote")}{" "}
      {on !== null && (
        <button
          type="button"
          className="link"
          onClick={() => {
            setCounting(!on);
            setOn(!on);
          }}
        >
          {on ? t("countOff") : t("countOn")}
        </button>
      )}
    </p>
  );
}
