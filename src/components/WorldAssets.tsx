"use client";

import { Fragment, useEffect, useState } from "react";
import { WORLDS } from "@/core/data/worlds";
import { fontsHref, namesHref } from "@/lib/fonts";
import type { WorldId } from "@/core/types";

const NAMES = namesHref(WORLDS.map((w) => `${w.name.tr}${w.name.en}`).join(""));

/**
 * The stylesheets a page needs for its worlds: each world's Google Fonts and its theme kit
 * (/theme/<id>.css). React hoists them into <head>, keeps one copy of each and, on the client,
 * adds the next world's while a transition covers the screen. With `every`, also the nine
 * display faces cut to the worlds' names and the theme of every world (the gate, /worlds,
 * the passport); there, once the page is idle, every world's font stylesheet is fetched into
 * the cache, so a journey from there never waits on the network. `v` is themeVersion(),
 * passed down from the layout so the theme kit itself never ships to the browser.
 */
export function WorldAssets({ worlds, every, v }: { worlds: WorldId[]; every: boolean; v: string }) {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    if (!every || idle) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setIdle(true));
      return () => w.cancelIdleCallback?.(id);
    }
    const id = setTimeout(() => setIdle(true), 1500);
    return () => clearTimeout(id);
  }, [every, idle]);

  return (
    <>
      {[...new Set(worlds)].map((w) => (
        <Fragment key={w}>
          <link rel="stylesheet" href={fontsHref([w])} precedence="fonts" />
          {/* all.css already holds every world: another file would only restyle the page mid-transition */}
          {!every && <link rel="stylesheet" href={`/theme/${w}.css?v=${v}`} precedence="theme" />}
        </Fragment>
      ))}
      {every && (
        <>
          <link rel="stylesheet" href={NAMES} precedence="fonts" />
          <link rel="stylesheet" href={`/theme/all.css?v=${v}`} precedence="theme" />
        </>
      )}
      {idle && WORLDS.map((w) => <link key={w.id} rel="prefetch" as="style" href={fontsHref([w.id])} />)}
    </>
  );
}
