"use client";

/**
 * The Cocktail Book's words on a drink (src/data/bookDetail*.ts), in three places: the leaf under a
 * spread of /book, the drink's own page (roadmap 1.9), and the reading mode, which lays the same leaf
 * on the world's paper over the whole screen, in a size the reader chooses.
 */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Cocktail, L } from "@/core/types";
import type { BookDetail } from "@/data/bookDetail";
import type { BookPage } from "@/lib/bookPage";
import { usePrefs } from "@/lib/prefs";
import { drinkUrl } from "@/lib/stage/assets";
import { nameLang } from "@/lib/ui";

const l = (tr: string, en: string): L => ({ tr, en });
export const READ = {
  open: l("Okuma modu", "Reading mode"),
  close: l("Kapat", "Close"),
  smaller: l("Yazıyı küçült", "Smaller text"),
  bigger: l("Yazıyı büyüt", "Larger text"),
  next: l("Sonraki sayfa", "Next page"),
};

/** The variations; the ones the site has a recipe for lead there. */
export function Variations({ d, links = {} }: { d: BookDetail; links?: Record<string, string> }) {
  const { pick } = usePrefs();
  return (
    <dl className="cb-vars">
      {d.variations.map((x) => (
        <div key={x.name.tr}>
          <dt lang={nameLang(x.name)}>{links[x.name.tr] ? <Link href={`/cocktails/${links[x.name.tr]}`}>{pick(x.name)} →</Link> : pick(x.name)}</dt>
          <dd>{pick(x.note)}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The leaf: the full story, the method step by step, why it works, variations, a note. */
export function Leaf({ d, name, links }: { d: BookDetail; name: L; links?: Record<string, string> }) {
  const { pick, t } = usePrefs();
  return (
    <section className="cb-leaf" aria-label={`${pick(name)} · ${t("bookStory")}`}>
      <div className="cb-leaf-story">
        <h3>{t("bookStory")}</h3>
        {d.history.map((x, i) => (
          <p key={i} className={i === 0 ? "cb-lead" : undefined}>{pick(x)}</p>
        ))}
      </div>
      <div className="cb-leaf-craft">
        <h3>{t("bookMethod")}</h3>
        <ol className="cb-steps">
          {d.steps.map((x, i) => (
            <li key={i}>{pick(x)}</li>
          ))}
        </ol>
        <h3>{t("whyTitle")}</h3>
        <p>{pick(d.why)}</p>
        <h3>{t("bookVariations")}</h3>
        <Variations d={d} links={links} />
        <aside className="cb-tip">
          <span>{t("bookTip")}</span>
          <p>{pick(d.tip)}</p>
        </aside>
      </div>
    </section>
  );
}

const SIZES = [1, 1.15, 1.32, 1.5];
const SIZE_KEY = "garnish:reading";

/** Reading mode. Opened only by a tap or ?oku=1, so nothing here is drawn on the server. */
export function Reading({ c, book, onClose }: { c: Cocktail; book: BookPage; onClose: () => void }) {
  const { world, pick } = usePrefs();
  const box = useRef<HTMLDialogElement>(null);
  const [size, setSize] = useState(() => {
    try {
      const n = Number(localStorage.getItem(SIZE_KEY));
      return Number.isInteger(n) && SIZES[n] ? n : 0;
    } catch {
      return 0;
    }
  });
  const resize = (n: number) => {
    setSize(n);
    try {
      localStorage.setItem(SIZE_KEY, String(n));
    } catch {}
  };

  // a page of its own for the back button, as the guide: open = a history entry, back = close
  useEffect(() => {
    const el = box.current;
    if (!window.history.state?.reading) window.history.pushState({ reading: true }, "");
    const onPop = () => {
      if (!window.history.state?.reading) onClose();
    };
    window.addEventListener("popstate", onPop);
    if (el && !el.open) el.showModal();
    document.body.classList.add("sheet-open");
    return () => {
      window.removeEventListener("popstate", onPop);
      document.body.classList.remove("sheet-open");
      el?.close();
    };
  }, [onClose]);
  const close = useCallback(() => {
    if (window.history.state?.reading) window.history.back();
    else onClose();
  }, [onClose]);

  return createPortal(
    <dialog
      ref={box}
      className={`reading cbook cbook-${world ?? "maison"}`}
      aria-labelledby="reading-h"
      style={{ "--read": SIZES[size] } as React.CSSProperties}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="reading-bar">
        <span>{book.n} / {book.of}</span>
        <button onClick={() => resize(size - 1)} disabled={size === 0} aria-label={pick(READ.smaller)} title={pick(READ.smaller)}>A−</button>
        <button onClick={() => resize(size + 1)} disabled={size === SIZES.length - 1} aria-label={pick(READ.bigger)} title={pick(READ.bigger)}>A+</button>
        <button onClick={close} aria-label={pick(READ.close)} title={pick(READ.close)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
            <path d="M6 6 L18 18 M18 6 L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <header className="reading-head">
        <img src={drinkUrl(c.id)} alt="" />
        <div>
          <p>{pick(c.origin)}</p>
          <h2 id="reading-h" lang={nameLang(c.name)}>{pick(c.name)}</h2>
          <p className="reading-story">{pick(c.story)}</p>
        </div>
      </header>
      <Leaf d={book.d} name={c.name} links={book.links} />
      <footer className="reading-foot">
        {/* takes this page's place, so back closes the book instead of leafing through it */}
        <Link replace href={`/cocktails/${book.next.id}?oku=1`}>
          <small>{pick(READ.next)}</small>
          <span lang={nameLang(book.next.name)}>{pick(book.next.name)} →</span>
        </Link>
      </footer>
    </dialog>,
    document.body,
  );
}
