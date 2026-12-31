"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { shareCode } from "@/lib/share";
import { formatAmount } from "@/components/CocktailCard";
import { CocktailCard } from "@/components/CocktailCard";
import { LogoFull } from "@/core/components/Logo";
import { ingredientById } from "@/core/data/ingredients";
import { findCocktail } from "@/lib/catalog";
import { usePrefs } from "@/lib/prefs";
import { count } from "@/lib/count";
import type { Cocktail } from "@/core/types";
import { Echo } from "@/components/Echo";
import { nameLang, fitWord } from "@/lib/ui";
import { TRIO, trayScene } from "@/lib/stage/scenes";
import { useScene } from "@/lib/stage/useScene";

export default function CollectionPage() {
  const { favourites, creations, pick, t, lang, set, world, palette, zero, traveller, unit } = usePrefs();
  const [pdf, setPdf] = useState<"idle" | "busy" | "error">("idle");
  const saved = favourites.map((id) => findCocktail(id, creations)).filter(Boolean) as Cocktail[];
  const menu = [...creations, ...saved.filter((s) => !s.author)];

  const router = useRouter();
  const w = world ?? "maison";
  const tray = (saved.length ? saved.filter((c) => !c.author).map((c) => c.id) : TRIO[w].slice(0, 1)).slice(0, 3);
  useScene(() => trayScene(w, tray, (id) => router.push(`/cocktails/${id}`)), `${w}|${tray.join()}`);

  // a real PDF, made on the server: window.print() does nothing in phone in-app browsers
  const downloadPdf = async () => {
    count("pdf");
    setPdf("busy");
    try {
      const o = { world: world ?? "maison", palette, lang, zero };
      const res = await fetch("/api/menu", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ codes: menu.map((c) => shareCode(c, o)), by: traveller.trim() || undefined, unit }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const file = new File([await res.blob()], `garnish-menu-${o.world}.pdf`, { type: "application/pdf" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file);
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      setPdf("idle");
    } catch {
      setPdf("error");
    }
  };

  return (
    <>
      <article className="drinkpage set-page no-print">
      <header className="detail-head">
        <h1 style={fitWord(t("nav_collection"))}>{t("nav_collection")}</h1>
        <Echo text={t("nav_collection")} />
        <p>{t("collectionSub")}</p>
      </header>

      {menu.length === 0 ? (
        <>
          <p className="muted">{t("emptyCollection")}</p>
          <Link href="/cocktails" className="btn">{t("nav_cocktails")} <span aria-hidden>→</span></Link>
        </>
      ) : (
          <div className="row-gap">
            <button className="btn" onClick={downloadPdf} disabled={pdf === "busy"} aria-busy={pdf === "busy"}>
              {pdf === "busy" ? t("pdfBusy") : t("downloadPdf")}
            </button>
            <button className="btn ghost" onClick={() => window.print()}>{t("printMenu")}</button>
            {pdf === "error" && <p className="hint" role="alert">{t("pdfError")}</p>}
          </div>
      )}
      </article>

      {menu.length > 0 && (
        <>

          {creations.length > 0 && (
            <section className="section no-print">
              <h2>{t("creations")}</h2>
              <div className="grid">
                {creations.map((c) => (
                  <div key={c.id}>
                    <CocktailCard c={c} />
                    <button className="link" onClick={() => set({ creations: creations.filter((x) => x.id !== c.id), favourites: favourites.filter((f) => f !== c.id) })}>
                      × {t("remove")}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
          {saved.length > 0 && (
            <section className="section no-print">
              <h2>{t("favourites")}</h2>
              <div className="grid">{saved.map((c) => <CocktailCard key={c.id} c={c} />)}</div>
            </section>
          )}

          {/* printable menu (also visible on screen as a preview) */}
          <section className="section print-menu" style={{ textAlign: "center" }}>
            <div style={{ color: "var(--accent)" }}>
              <LogoFull width={180} />
            </div>
            <div className="grid wide" style={{ marginTop: 20 }}>
              {menu.map((c) => (
                <div key={c.id} className="card" style={{ textAlign: "center" }}>
                  <h3 lang={nameLang(c.name)}>{pick(c.name)}</h3>
                  <p className="muted" style={{ fontSize: "var(--fs-small)" }}>
                    {c.parts
                      .map((p) => {
                        const i = ingredientById(p.id);
                        return i ? `${pick(i.name)} ${p.ml > 0 ? formatAmount(p.ml, lang, false, i.category, unit) : ""}`.trim() : "";
                      })
                      .join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}
