"use client";

import { useEffect, useState } from "react";
import { COCKTAILS } from "@/core/data/cocktails";
import { INGREDIENTS } from "@/core/data/ingredients";
import { WORLDS } from "@/core/data/worlds";
import type { Lang } from "@/core/types";
import { BOTTLE, bottleUrl, depthUrl, DRINK, drinkThumb, drinkUrl, glassUrl, PROP, propUrl, roomThumb, roomUrl, shelfUrl } from "@/lib/stage/assets";
import { usePrefs } from "@/lib/prefs";
import { useHydrated } from "@/lib/useHydrated";

const READY = "garnish:offline-ready";
const PAGES = ["/", "/cocktails", "/book", "/cellar", "/atelier", "/lineage", "/concierge", "/bar", "/party", "/secret", "/season", "/takvim", "/glass-ice", "/fal", "/shot", "/rehber", "/ustalik", "/worlds", "/defter", "/collection", "/offline"];

/** Registers the service worker (production only) and reports whether the network is there. */
export function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const set = () => setOnline(navigator.onLine);
    set();
    window.addEventListener("online", set);
    window.addEventListener("offline", set);
    return () => {
      window.removeEventListener("online", set);
      window.removeEventListener("offline", set);
    };
  }, []);
  return online;
}

/** "Make it work offline": the service worker fetches every page once. */
/** every picture the site can show: rooms, shelves, drinks, bottles, the Atelier's glasses, ice and garnishes (bottles with the labels of the language the site is read in) */
async function pictures(lang: Lang): Promise<string[]> {
  const g = (await import("@/data/glass3d.json")).default as unknown as { v: Record<string, { clear: boolean }>; g: Record<string, unknown>; i: Record<string, unknown> };
  return [
    ...WORLDS.flatMap(({ id }) => [depthUrl(id, "p"), depthUrl(id, "d")]),
    ...[...WORLDS.map((w) => w.id), "midnight" as const, "bordeaux" as const].flatMap((r) => [roomThumb(r), shelfUrl(r), roomUrl(r, "p"), roomUrl(r, "d")]),
    ...Object.keys(DRINK).flatMap((id) => [drinkThumb(id), drinkUrl(id)]),
    ...Object.keys(BOTTLE).map((id) => bottleUrl(id, lang)),
    ...Object.keys(PROP).map(propUrl),
    ...Object.entries(g.v).flatMap(([k, v]) => (k === "tin" ? WORLDS.map((w) => glassUrl(`tin-${w.id}-shell`)) : [glassUrl(`${k}-shell`), ...(v.clear ? [glassUrl(`${k}-fill`)] : [])])),
    glassUrl("spoon"),
    ...Object.keys(g.g).map((k) => glassUrl(`g-${k}`)),
    ...["cube", "sphere", "collins", "crushed"].map((k) => glassUrl(`i-${k}`)),
    ...["anatolia-400", "anatolia-700", "sakura", "sakura-body-400", "sakura-body-500", "tiki"].map((f) => `/fonts/${f}.ttf`),
  ];
}

export function OfflineKit() {
  const { t, lang } = usePrefs();
  const [state, setState] = useState<{ done: number; total: number } | null>(null);
  const [ready, setReady] = useState<string | null>(null);
  const supported = useHydrated() && "serviceWorker" in navigator;

  useEffect(() => {
    try {
      setReady(localStorage.getItem(READY));
    } catch {
      /* ignore */
    }
  }, []);

  if (!supported) return null;
  const start = async () => {
    const reg = await navigator.serviceWorker.ready;
    if (!reg.active) return;
    const urls = [...PAGES, ...COCKTAILS.map((c) => `/cocktails/${c.id}`), ...INGREDIENTS.map((i) => `/cellar/${i.id}`), ...(await pictures(lang))];
    const ch = new MessageChannel();
    setState({ done: 0, total: urls.length });
    ch.port1.onmessage = (e) => {
      setState({ done: e.data.done, total: e.data.total });
      if (e.data.finished) {
        const d = new Date().toISOString();
        try {
          localStorage.setItem(READY, d);
        } catch {
          /* ignore */
        }
        setReady(d);
        setState(null);
      }
    };
    reg.active.postMessage({ type: "precache", urls }, [ch.port2]);
  };

  return (
    <div className="offline-kit">
      {state ? (
        <>
          <span>{t("offlineSaving", { done: state.done, total: state.total })}</span>
          <i className="offline-bar"><b style={{ width: `${(state.done / state.total) * 100}%` }} /></i>
        </>
      ) : (
        <button className="link" onClick={start}>
          {ready ? "✓ " + t("offlineReady") : t("offlineMake")}
        </button>
      )}
    </div>
  );
}
