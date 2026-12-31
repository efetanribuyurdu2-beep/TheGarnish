"use client";

import { useEffect, useState } from "react";
import { Echo } from "@/components/Echo";
import { Nazar } from "@/components/Nazar";
import { PALETTES, WORLDS, type World } from "@/core/data/worlds";
import { DoorPicture } from "@/components/DoorPicture";
import { usePrefs, TRANSIT_IN } from "@/lib/prefs";
import type { PrefetchKind } from "next/dist/client/components/router-reducer/router-reducer-types";
import { useRouter } from "next/navigation";
import type { PaletteId, WorldId } from "@/core/types";
import { SfxToggle } from "@/components/SfxToggle";
import { DoorLine, useDoor } from "@/components/JazzDoor";

const ICON: Record<WorldId, string> = {
  maison: "◆",
  anatolia: "",
  cosmos: "✦",
  jazz: "♫",
  sakura: "❀",
  alchemist: "☿",
  tiki: "☀",
  boreal: "❄",
  riviera: "❦",
};

/** The world switcher: one portal per world, each dressed in its own wall, band, emblem and type. */
export default function WorldsPage() {
  const { t, pick, world, palette, travel: go, jazzKey, stamps } = usePrefs();
  const router = useRouter();
  // a journey ends in the new world's room (its home page), not in front of the doors again
  const travel: typeof go = (id, patch) => {
    go(id, patch);
    setTimeout(() => router.push("/"), TRANSIT_IN);
  };
  // the room behind the door is fetched whole beforehand, so the cover never opens on this page while the network answers
  useEffect(() => {
    router.prefetch("/", { kind: "full" as PrefetchKind });
  }, [router]);
  const [open, setOpen] = useState<WorldId | null>(null);
  const [chosen, setChosen] = useState<PaletteId>(palette);
  const jazz = WORLDS.find((w) => w.password);
  const door = useDoor(jazz, () => jazz && travel(jazz.id, { jazzKey: true }));

  // /worlds#jazz opens that portal (links from the passport and other pages)
  useEffect(() => {
    const id = window.location.hash.slice(1) as WorldId;
    if (WORLDS.some((w) => w.id === id)) {
      setOpen(id);
      setTimeout(() => document.getElementById(`portal-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 200);
    }
  }, []);

  const choose = (w: World) => {
    if (w.id === "maison" || (w.password && !jazzKey && world !== "jazz")) {
      setOpen(open === w.id ? null : w.id);
      door.reset();
      return;
    }
    if (w.id !== world) travel(w.id);
  };

  return (
    <>
      <header className="page-head">
        <h1>{t("nav_worlds")}</h1>
        <Echo text={t("nav_worlds")} />
        <p>{t("chooseWorldSub")}</p>
        <div className="row-gap">
          <SfxToggle />
        </div>
      </header>

      <div className="portals">
        {WORLDS.map((w) => {
          const here = w.id === world;
          const got = ["arrival", "tasting", "master"].filter((k) => stamps?.[`${w.id}:${k}`]).length;
          const isOpen = open === w.id;
          return (
            <article key={w.id} id={`portal-${w.id}`} className={`portal wc-${w.id} ${here ? "here" : ""} ${isOpen ? "open" : ""}`} style={{ "--c0": w.swatch[0], "--c1": w.swatch[1], "--c2": w.swatch[2] } as React.CSSProperties}>
              <button className="portal-face" data-world={w.id} onClick={() => choose(w)} aria-expanded={isOpen} aria-label={`${pick(w.name)}: ${pick(w.tagline)}`}>
                <DoorPicture id={w.id} palette={palette} />
                <span className="door-words">
                  <span className="wc-name" lang="en">{pick(w.name)}</span>
                  <span className="portal-tag">{pick(w.tagline)}</span>
                  <span className="portal-foot">
                    <b>{here ? t("youAreHere") : t("travelTo")}</b>
                    <span className="portal-stamps" title={t("stampsCount")}>{"●".repeat(got)}{"○".repeat(3 - got)}</span>
                  </span>
                </span>
              </button>

              {isOpen && w.id === "maison" && (
                <div className="portal-step">
                  <span className="eyebrow">{t("palette")}</span>
                  <div className="palette-row">
                    {PALETTES.map((p) => (
                      <button key={p.id} className={`palette-chip ${chosen === p.id ? "on" : ""}`} onClick={() => setChosen(p.id)}>
                        <span className="pc-dot" style={{ background: `linear-gradient(135deg, ${p.swatch[0]} 50%, ${p.swatch[1]} 50%)` }} />
                        {pick(p.name)}
                      </button>
                    ))}
                  </div>
                  <button className="btn" onClick={() => travel("maison", { palette: chosen })}>{t("enter")}</button>
                </div>
              )}
              {isOpen && w.password && (
                <form
                  className={`portal-step door ${door.wrong ? "shake" : ""}`}
                  onSubmit={(e) => {
                    e.preventDefault();
                    door.knock();
                  }}
                >
                  <span className="eyebrow">{t("password")}</span>
                  <input className="input center" value={door.pw} onChange={(e) => door.setPw(e.target.value)} placeholder="• • • • •" autoFocus aria-label={t("password")} />
                  <DoorLine w={w} tries={door.tries} />
                  <button className="btn">{t("knock")}</button>
                </form>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
