"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { PALETTES, worldById } from "@/data/worlds";
import { usePrefs } from "@/lib/prefs";
import { nameLang } from "@/lib/ui";
import { LogoMark } from "./Logo";
import { LangToggle } from "./WorldGate";
import { OfflineKit } from "./Offline";
import { useSeason } from "@/lib/useSeason";
import { GROUPS } from "@/lib/pages";

/**
 * Every page of the site in one place, opened from the GARNISH logo (or the menu
 * button) instead of a row of tabs. The panel is drawn in the world's hand: its
 * pattern runs down the edge, its corners and section glyphs come from the theme
 * kit, and it is headed by the world's bar.
 */

export function GarnishMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { world, pick, t, palette, set } = usePrefs();
  const path = usePathname();
  const w = worldById(world ?? "maison");
  const panel = useRef<HTMLDivElement>(null);
  const season = useSeason();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("a, button")?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <div className={`gm gm-${w.id} ${open ? "open" : ""}`} aria-hidden={!open} inert={!open}>
      <button className="gm-scrim" aria-label={t("close")} tabIndex={-1} onClick={onClose} />
      <div className="gm-panel" ref={panel} role="dialog" aria-modal="true" aria-label={t("menu")}>
        <span className="gm-edge" aria-hidden />
        <span className="wm-corner tr" aria-hidden />
        <span className="wm-corner br" aria-hidden />
        <header className="gm-head">
          <Link href="/" className="gm-home" onClick={onClose}>
            <LogoMark size={42} />
            <span>
              <b>GARNISH</b>
              <small lang={nameLang(w.bar)}>{pick(w.bar)}</small>
            </span>
          </Link>
          <button className="gm-close" onClick={onClose} aria-label={t("close")}>
            ✕
          </button>
        </header>
        <p className="gm-greeting">{pick(w.greeting)}</p>
        <div className="gm-lang">
          <LangToggle />
        </div>
        {w.id === "maison" && (
          <div className="gm-palette palette-mini" role="group" aria-label={t("palette")}>
            <span>{t("palette")}</span>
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
        <nav className="gm-groups" aria-label="Main">
          {GROUPS.map((g) => (
            <section key={g.title.en} className="gm-group">
              <h2 className="gm-group-title">{pick(g.title)}</h2>
              <ul>
                {g.items.filter(([href]) => href !== "/season" || season).map(([href, key, sub]) => (
                  <li key={href}>
                    <Link href={href} onClick={onClose} className={`${path.startsWith(href) ? "on" : ""} ${href === "/season" ? "gm-season" : ""}`} aria-current={path.startsWith(href) ? "page" : undefined}>
                      <span className="gm-name">{href === "/season" && season ? pick(season.name) : t(key)}</span>
                      <span className="gm-sub">{pick(sub)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
        <OfflineKit />
      </div>
    </div>
  );
}
