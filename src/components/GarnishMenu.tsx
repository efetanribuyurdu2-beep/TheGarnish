"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { PALETTES, worldById } from "@/core/data/worlds";
import { allCocktails } from "@/lib/catalog";
import { fold, searchCocktails, searchIngredients } from "@/lib/search";
import { seasonById } from "@/lib/seasons";
import { usePrefs } from "@/lib/prefs";
import { countSearch } from "@/lib/count";
import { nameLang } from "@/lib/ui";
import { LogoMark } from "@/core/components/Logo";
import { LangToggle } from "@/components/WorldGate";
import { OfflineKit } from "@/components/Offline";
import { useSeason } from "@/lib/useSeason";
import { GROUPS, PAGE_ITEMS } from "@/lib/pages";

/** Pages shown in the menu only while their season is on ("/season" for any season). */
const SEASONAL: Record<string, string> = { "/season": "*", "/takvim": "yilbasi" };

/**
 * Every page of the site in one place, opened from the GARNISH logo (or the menu
 * button) instead of a row of tabs. The panel is drawn in the world's hand: its
 * pattern runs down the edge, its corners and section glyphs come from the theme
 * kit, and it is headed by the world's bar. At its top, search across every
 * world (roadmap 0.5): drinks, bottles and pages as you type, the full list on
 * /cocktails?q=… with Enter.
 */

export function GarnishMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { world, pick, t, palette, set, creations } = usePrefs();
  const router = useRouter();
  const [q, setQ] = useState("");
  const path = usePathname();
  const w = worldById(world ?? "maison");
  const panel = useRef<HTMLDivElement>(null);
  const season = useSeason();

  // a closed menu forgets the search
  useEffect(() => {
    if (!open) setQ("");
  }, [open]);

  const asking = q.trim().length > 0;
  const found = useMemo(() => (asking ? searchCocktails(allCocktails(world, creations), q) : []), [asking, q, world, creations]);
  const drinks = found.slice(0, 6);
  // counted once the visitor stops typing, with how many drinks it found (src/lib/count.ts)
  useEffect(() => {
    if (open) countSearch("menu", q, found.length);
  }, [open, q, found.length]);
  const bottles = useMemo(() => (asking ? searchIngredients(q, 4) : []), [asking, q]);
  const pages = asking ? PAGE_ITEMS.filter(([href, key, sub]) => (!SEASONAL[href] || season?.id === SEASONAL[href] || (href === "/season" && season)) && [t(key), pick(sub)].some((x) => fold(x).includes(fold(q)))).slice(0, 4) : [];
  const everywhere = `/cocktails?q=${encodeURIComponent(q.trim())}#all`;
  const where = (c: (typeof drinks)[number]) =>
    c.author ? t("creations") : c.season ? pick(seasonById(c.season)!.name) : c.world === "all" ? t("classics") : worldById(c.world).name.en;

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
        <form
          className="gm-search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (!asking) return;
            router.push(everywhere);
            onClose();
          }}
        >
          <label className="find-field">
            <svg className="find-glyph" viewBox="0 0 24 24" width="18" height="18" aria-hidden>
              <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="M15.4 15.4 21 21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <input className="input" type="search" enterKeyHint="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("searchAll")} aria-label={t("searchLabel")} />
          </label>
        </form>
        {asking ? (
          <div className="gm-results" aria-live="polite">
            {drinks.length > 0 && (
              <section className="gm-group">
                <h2 className="gm-group-title">{t("nav_cocktails")}</h2>
                <ul>
                  {drinks.map((c) => (
                    <li key={c.id}>
                      <Link href={`/cocktails/${c.id}`} onClick={onClose}>
                        <span className="gm-name" lang={nameLang(c.name)}>{pick(c.name)}</span>
                        <span className="gm-sub" lang={c.world !== "all" && !c.author ? "en" : undefined}>{where(c)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {bottles.length > 0 && (
              <section className="gm-group">
                <h2 className="gm-group-title">{t("nav_cellar")}</h2>
                <ul>
                  {bottles.map((i) => (
                    <li key={i.id}>
                      <Link href={`/cellar/${i.id}`} onClick={onClose}>
                        <span className="gm-name" lang={nameLang(i.name)}>{pick(i.name)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {pages.length > 0 && (
              <section className="gm-group">
                <h2 className="gm-group-title">{t("menu")}</h2>
                <ul>
                  {pages.map(([href, key, sub]) => (
                    <li key={href}>
                      <Link href={href} onClick={onClose}>
                        <span className="gm-name">{t(key)}</span>
                        <span className="gm-sub">{pick(sub)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {drinks.length + bottles.length + pages.length === 0 ? (
              <p className="muted gm-none">{t("searchNone")}</p>
            ) : (
              <Link className="link gm-all" href={everywhere} onClick={onClose}>
                {t("searchMore")} →
              </Link>
            )}
          </div>
        ) : (
          <nav className="gm-groups" aria-label="Main">
            {GROUPS.map((g) => (
              <section key={g.title.en} className="gm-group">
                <h2 className="gm-group-title">{pick(g.title)}</h2>
                <ul>
                  {g.items.filter(([href]) => !SEASONAL[href] || season?.id === SEASONAL[href] || (href === "/season" && season)).map(([href, key, sub]) => (
                    <li key={href}>
                      <Link href={href} onClick={onClose} className={`${path.startsWith(href) ? "on" : ""} ${SEASONAL[href] ? "gm-season" : ""}`} aria-current={path.startsWith(href) ? "page" : undefined}>
                        <span className="gm-name">{href === "/season" && season ? pick(season.name) : t(key)}</span>
                        <span className="gm-sub">{pick(sub)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
        )}
        <OfflineKit />
      </div>
    </div>
  );
}
