"use client";

import { useEffect, useState } from "react";
import { seasonDrinks } from "@/lib/catalog";
import { count } from "@/lib/count";
import { cardPath, cleanName } from "@/lib/newyear";
import { usePrefs } from "@/lib/prefs";
import type { Season } from "@/lib/seasons";
import { shareCode } from "@/lib/share";
import { nameLang } from "@/lib/ui";
import { useHydrated } from "@/lib/useHydrated";

/** A season's glass sent to a friend: choose the drink, sign it, share /kart/<code>?ad=<name> (seasonCard.tsx draws the card). */
export function CardSender({ season, title }: { season: Season; title?: string }) {
  const { t, pick, world, palette, lang, zero, traveller } = usePrefs();
  const hydrated = useHydrated();
  const drinks = seasonDrinks(season.id);
  const [drink, setDrink] = useState(season.card.drink);
  const [from, setFrom] = useState("");
  const [shown, setShown] = useState("");
  const [copied, setCopied] = useState(false);
  const c = drinks.find((d) => d.id === drink) ?? drinks[0];
  const code = shareCode(c, { world: world ?? "maison", palette, lang, zero });

  // the passport's name signs the card until the visitor types another
  useEffect(() => {
    if (traveller) {
      setFrom((f) => f || traveller);
      setShown((f) => f || cleanName(traveller));
    }
  }, [traveller]);
  // the preview follows the name once typing pauses
  useEffect(() => {
    const id = setTimeout(() => setShown(cleanName(from)), 700);
    return () => clearTimeout(id);
  }, [from]);

  const url = () => location.origin + cardPath(code, from);
  const text = () => (cleanName(from) ? pick(season.card.from).replace("{name}", cleanName(from)) : pick(season.card.anon));
  const counted = (x: string) => count("share", { d: c.id, x: `ny-${x}` });
  const copy = async () => {
    counted("link");
    try {
      await navigator.clipboard.writeText(url());
    } catch {
      window.prompt(t("copyLink"), url());
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };
  const native = async () => {
    counted("native");
    try {
      await navigator.share({ title: pick(season.card.title), text: text(), url: url() });
    } catch {
      /* closed */
    }
  };
  const canShare = hydrated && typeof navigator.share === "function";

  return (
    <section id="kart" className="ny-send">
      <h2>{title ?? pick(season.card.send)}</h2>
      <p>{pick(season.card.sub)}</p>
      <div className="ny-send-grid">
        <img className="ny-send-card" src={`/api/card?c=${encodeURIComponent(code)}&ny=${encodeURIComponent(shown || "1")}`} width={1200} height={630} alt={pick(season.card.title)} loading="lazy" />
        <div className="ny-send-form">
          <label>
            <span>{t("cardFrom")}</span>
            <input className="input" value={from} maxLength={32} onChange={(e) => setFrom(e.target.value)} autoComplete="given-name" />
          </label>
          <span className="ny-send-label">{t("cardDrink")}</span>
          <div className="ny-send-drinks" role="radiogroup" aria-label={t("cardDrink")}>
            {drinks.map((d) => (
              <button key={d.id} role="radio" aria-checked={d.id === c.id} className={`chip ${d.id === c.id ? "on" : ""}`} onClick={() => setDrink(d.id)} lang={nameLang(d.name)}>
                {pick(d.name)}
              </button>
            ))}
          </div>
          <div className="row-gap ny-send-actions">
            {canShare && (
              <button className="btn" onClick={native}>
                {t("cardShare")}
              </button>
            )}
            <a className={`btn ${canShare ? "ghost" : ""}`} href={hydrated ? `https://wa.me/?text=${encodeURIComponent(`${text()} ${url()}`)}` : undefined} target="_blank" rel="noopener noreferrer" onClick={() => counted("whatsapp")}>
              WhatsApp
            </a>
            <button className="btn ghost" onClick={copy}>
              {copied ? t("cardCopied") : t("copyLink")}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
