"use client";

import { useState } from "react";
import { worldById } from "@/core/data/worlds";
import type { Lang, WorldId } from "@/core/types";
import { engraving, type Dna } from "@/lib/garnishDna";
import { usePrefs } from "@/lib/prefs";
import styles from "./GarnishDna.module.css";

// Render locally. Only the title, taste notes, world and geometric motif leave the page.
function downloadCard(dna: Dna, world: WorldId, lang: Lang, theme: CSSStyleDeclaration) {
  const token = (name: string) => theme.getPropertyValue("--" + name).trim();
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.fillStyle = token("bg");
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = token("accent");
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 44, 992, 1262);
  ctx.strokeRect(54, 54, 972, 1242);
  ctx.save();
  ctx.translate(540, 582);
  ctx.scale(4, 4);
  ctx.lineWidth = 0.52;
  for (const { path, angles } of engraving(dna.profile, world)) {
    const loop = new Path2D(path);
    for (const angle of angles) {
      ctx.save();
      ctx.rotate(angle * Math.PI / 180);
      ctx.stroke(loop);
      ctx.restore();
    }
  }
  ctx.restore();
  ctx.textAlign = "center";
  ctx.fillStyle = token("accent");
  ctx.font = '40px Georgia, serif';
  ctx.fillText("G A R N I S H   ·   D N A", 540, 180);
  ctx.fillStyle = token("ink");
  ctx.font = `76px ${token("font-display")}`;
  ctx.fillText(dna.title[lang], 540, 1030, 900);
  ctx.font = "italic 44px Georgia, serif";
  ctx.fillText(dna.notes[lang], 540, 1112);
  ctx.fillStyle = token("accent");
  ctx.font = "32px Georgia, serif";
  ctx.fillText(worldById(world).name[lang], 540, 1232);
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = "garnish-dna.png";
  link.click();
}

export function GarnishDna({ dna }: { dna: Dna }) {
  const { lang, world } = usePrefs();
  const [failed, setFailed] = useState(false);
  const theme = world ?? "maison";
  return (
    <div className={styles.identity}>
      <svg width="112" height="112" viewBox="-96 -96 192 192" fill="none" stroke="var(--accent)" aria-hidden>
        {engraving(dna.profile, theme).map(({ path, angles }, i) => (
          <g key={i}>
            {angles.map((angle) => <path key={angle} d={path} transform={`rotate(${angle})`} />)}
          </g>
        ))}
      </svg>
      <div>
        <span className="eyebrow" lang="en">Garnish DNA</span>
        <h3>{dna.title[lang]}</h3>
        <button type="button" className="btn ghost small" onClick={(e) => {
          try {
            downloadCard(dna, theme, lang, getComputedStyle(e.currentTarget));
            setFailed(false);
          } catch {
            setFailed(true);
          }
        }}>
          {lang === "tr" ? "DNA kartını indir" : "Download DNA card"}
        </button>
        {failed && <p role="alert">{lang === "tr" ? "Kart oluşturulamadı." : "Could not create the card."}</p>}
      </div>
    </div>
  );
}
