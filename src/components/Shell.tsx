"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { PALETTES, worldById } from "@/core/data/worlds";
import { usePrefs } from "@/lib/prefs";
import { nameLang } from "@/lib/ui";
import { GarnishMenu } from "@/components/GarnishMenu";
import { LogoMark } from "@/core/components/Logo";
import { MusicButton } from "@/components/MusicButton";
import { StampToast } from "@/components/StampToast";
import { WorldTransition } from "@/components/WorldTransition";
import { Room } from "@/components/Room";
import { LangToggle, WorldGate } from "@/components/WorldGate";
import { usePhase } from "@/lib/useDaytime";
import { useOnline } from "@/components/Offline";
import { SeasonLayer } from "@/components/Season";
import { NewYearMoments, Snowfall } from "@/components/NewYear";
import { BackGlyph, EdgeSwipe } from "@/components/BackButton";
import { TabBar } from "@/components/TabBar";
import { isTabRoot } from "@/lib/nav";
import { useTrail } from "@/lib/useTrail";
import { WorldAssets } from "@/components/WorldAssets";
import { CountNote, Counter } from "@/components/Counter";
import { Atmos } from "@/components/atmos/Atmos";

/** pages that show every world at once: they load every theme and each world's name face */
const EVERY = (path: string) => path === "/worlds" || path === "/ustalik";
/** pages made of the visitor's own data (localStorage): below the title they wait for it, rather than say "nothing saved yet" for a moment */
const MINE = new Set(["/defter", "/bar", "/collection", "/ustalik", "/party"]);

export function Shell({ children, themeV }: { children: React.ReactNode; themeV: string }) {
  const { ready, world, gate, t, pick, palette, set, zero, transit } = usePrefs();
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [path]);
  const closeMenu = useCallback(() => setMenu(false), []);
  usePhase(); // keeps <html data-time> in step with the clock
  // the header takes a shade once the page moves under it
  useEffect(() => {
    const on = () => document.documentElement.classList.toggle("scrolled", scrollY > 24);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  const online = useOnline();
  const { parent, back } = useTrail();

  const showGate = world === null || gate;
  const w = world ?? "maison";

  return (
    <>
      {/* this world's fonts and theme (and the next one's during a transition) */}
      <WorldAssets worlds={transit ? [w, transit.to] : [w]} every={showGate || EVERY(path)} v={themeV} />
      <Room world={w} path={path} off={!!transit || world === null} covered={world === null} />
      {/* the world's atmosphere: a WebGL scene where the world has one (src/lib/atmos) */}
      <Atmos world={w} path={path} off={!!transit || showGate} />
      {/* the season's decoration, over every world while a season is on (src/lib/seasons.ts) */}
      <SeasonLayer off={!!transit} />
      {/* New Year's Eve: snow behind the page, the opening once a season, the fireworks at midnight (NewYear.tsx) */}
      <Snowfall off={!!transit} />
      <WorldTransition />
      {showGate && <WorldGate />}
      <NewYearMoments hidden={!!transit} />
      {/* drawn on the server for every visitor (search engines too); hidden, not left out, while the gate is open */}
      <div className={`site ${world === null ? "gated" : ""}`}>
        <header className={`nav ${parent ? "has-back" : ""}`}>
          {/* back, or up when the visitor did not come from a page of ours (src/lib/nav.ts);
              on a phone a tab's own page has the bottom bar instead */}
          {parent && (
            <button className={`back-btn ${isTabRoot(path) ? "at-tab" : ""}`} onClick={back} aria-label={t("back")} title={t("back")}>
              <BackGlyph world={w} />
            </button>
          )}
          {/* the logo opens the menu: every page lives in one place, not in a row of tabs */}
          <button className="brand" aria-haspopup="dialog" aria-expanded={menu} onClick={() => setMenu(true)} title={t("menu")}>
            <LogoMark size={38} />
            <span className="brand-text">
              <b>GARNISH</b>
              <small lang={nameLang(worldById(w).name)}>{pick(worldById(w).name)}</small>
            </span>
            <span className="brand-caret" aria-hidden />
          </button>
          <div className="nav-tools">
            {w === "maison" && (
              <div className="palette-mini" role="group" aria-label={t("palette")}>
                {PALETTES.map((p) => (
                  <button
                    key={p.id}
                    title={pick(p.name)}
                    aria-label={pick(p.name)}
                    className={palette === p.id ? "on" : ""}
                    onClick={() => set({ palette: p.id })}
                    style={{ background: `linear-gradient(135deg, ${p.swatch[0]} 50%, ${p.swatch[1]} 50%)` }}
                  />
                ))}
              </div>
            )}
            <button className={`zero-toggle ${zero ? "on" : ""}`} onClick={() => set({ zero: !zero })} aria-pressed={zero} title={t("zeroToggle")}>
              <b>0%</b>
              <span>{t("zeroMode")}</span>
            </button>
            <MusicButton />
            <LangToggle />
            <Link href="/worlds" className={`world-btn ${path.startsWith("/worlds") ? "on" : ""}`} title={t("changeWorld")} aria-label={t("changeWorld")}>
              <svg viewBox="0 0 24 24" aria-hidden>
                <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                <ellipse cx="12" cy="12" rx="4.2" ry="9.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
                <path d="M2.5 12 H21.5 M4.5 6.5 H19.5 M4.5 17.5 H19.5" stroke="currentColor" strokeWidth="1.1" />
              </svg>
              <span>{t("nav_worlds")}</span>
            </Link>
            <button className="burger" aria-label={t("menu")} aria-haspopup="dialog" aria-expanded={menu} onClick={() => setMenu(true)}>
              <span />
              <span />
              <span />
            </button>
          </div>
        </header>
        {!online && <p className="offline-note" role="status">{t("offlineNow")}</p>}
        <GarnishMenu open={menu} onClose={closeMenu} />
        <main className="main" data-mine={MINE.has(path) || undefined} data-ready={ready || undefined}>
          {children}
        </main>
        <StampToast />
        <TabBar />
        <EdgeSwipe world={w} onBack={back} enabled={!!parent && !menu} />
        <footer className="footer">
          <LogoMark size={28} />
          <div className="footer-text">
            <p>{t("footer")}</p>
            <CountNote />
          </div>
        </footer>
        <Counter />
      </div>
    </>
  );
}
