"use client";

import { Fragment } from "react";
import { WORLDS } from "@/data/worlds";
import { fontsHref, namesHref } from "@/lib/fonts";
import type { WorldId } from "@/lib/types";

const NAMES = namesHref(WORLDS.map((w) => `${w.name.tr}${w.name.en}`).join(""));

/**
 * The stylesheets a page needs for its worlds: each world's Google Fonts and its theme kit
 * (/theme/<id>.css). React hoists them into <head>, keeps one copy of each and, on the client,
 * adds the next world's while a transition covers the screen. With `every`, also the nine
 * display faces cut to the worlds' names and the theme of every world (the gate, /worlds,
 * the passport). `v` is themeVersion(), passed down from the layout so the theme kit itself
 * never ships to the browser.
 */
export function WorldAssets({ worlds, every, v }: { worlds: WorldId[]; every: boolean; v: string }) {
  return (
    <>
      {[...new Set(worlds)].map((w) => (
        <Fragment key={w}>
          <link rel="stylesheet" href={fontsHref([w])} precedence="fonts" />
          <link rel="stylesheet" href={`/theme/${w}.css?v=${v}`} precedence="theme" />
        </Fragment>
      ))}
      {every && (
        <>
          <link rel="stylesheet" href={NAMES} precedence="fonts" />
          <link rel="stylesheet" href={`/theme/all.css?v=${v}`} precedence="theme" />
        </>
      )}
    </>
  );
}
