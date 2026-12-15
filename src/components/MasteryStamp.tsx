/**
 * The Mastery Path's stamps (roadmap 1.5): one per lesson drink, in the world's ink and outline
 * (inkStamp.tsx) with the family's glass in the middle: the rocks glass with its cube, the
 * Martini's cone, the coupe with a lime wheel, the coupe with a sugared rim and a twist, the tall
 * glass with bubbles, the coupe under foam with three beans. Hook-free: the server draws them
 * into the Usta card (src/lib/masterCard.tsx). `MasteryStampAt` is the client wrapper with an id.
 */
import { InkStamp } from "@/components/inkStamp";
import type { Lang, Root, WorldId } from "@/core/types";
import { ROMAN } from "@/lib/mastery";

export const FAMILY_SHORT: Record<Root, string> = {
  oldfashioned: "OLD FASHIONED",
  martini: "MARTINI",
  daiquiri: "DAIQUIRI",
  sidecar: "SIDECAR",
  highball: "HIGHBALL",
  flip: "FLIP",
};

const WORD = { tr: "USTALIK", en: "MASTERY" };

/** "2026-12-15" → "15.12.2026", read as written (no time zone can move the day). */
export const dotted = (day?: string) => (day ? day.split("-").reverse().join(".") : "");

export function FamilyMotif({ root }: { root: Root }) {
  switch (root) {
    case "oldfashioned":
      return (
        <g strokeWidth="1.8" strokeLinejoin="round">
          <path d="M-13 -13 L-11 14 H11 L13 -13" />
          <path d="M-11.6 4 H11.6" strokeWidth="1" />
          <rect x="-7" y="-6" width="12" height="11" rx="1.5" transform="rotate(-10)" />
          <path d="M7 -15 C11 -18 16 -15 14 -11" strokeLinecap="round" />
        </g>
      );
    case "martini":
      return (
        <g strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <path d="M-16 -14 H16 L0 3Z" />
          <path d="M0 3 V15 M-8 16 H8" />
          <path d="M-9 -4 L5 -17" strokeWidth="1.2" />
          <circle cx="-3" cy="-8" r="3.4" fill="currentColor" stroke="none" />
        </g>
      );
    case "daiquiri":
      return (
        <g strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <path d="M-15 -9 Q-15 4 0 4 Q15 4 15 -9Z" />
          <path d="M0 4 V15 M-8 16 H8" />
          <circle cx="11" cy="-10" r="5.4" strokeWidth="1.4" />
          {[0, 60, 120].map((a) => <path key={a} d="M0 -4.6 V4.6" transform={`translate(11 -10) rotate(${a})`} strokeWidth=".9" />)}
        </g>
      );
    case "sidecar":
      return (
        <g strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <path d="M-15 -8 Q-15 5 0 5 Q15 5 15 -8Z" />
          <path d="M0 5 V15 M-8 16 H8" />
          {[-13, -9, -5, -1, 3, 7, 11].map((x) => <circle key={x} cx={x} cy="-10.6" r="1.1" fill="currentColor" stroke="none" />)}
          <path d="M6 -12 C8 -17 13 -17 13 -13 C13 -10 17 -10 17 -13" strokeWidth="1.4" fill="none" />
        </g>
      );
    case "highball":
      return (
        <g strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <path d="M-9 -17 L-8 16 H8 L9 -17" />
          <path d="M3 -12 L9 -19" strokeWidth="1.4" />
          {[[-3, 9, 1.6], [2, 3, 1.3], [-2, -3, 1.1], [3, -8, 1.4], [-4, -11, 0.9]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} strokeWidth="1" />)}
        </g>
      );
    case "flip":
      return (
        <g strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <path d="M-15 -6 Q-15 6 0 6 Q15 6 15 -6Z" />
          <path d="M0 6 V16 M-8 16 H8" />
          <path d="M-15 -6 Q-12 -11 -8 -8 Q-4 -13 0 -9 Q4 -13 8 -8 Q12 -11 15 -6" strokeWidth="1.4" />
          {[-5, 0, 5].map((x) => <ellipse key={x} cx={x} cy="-13" rx="2" ry="2.6" transform={`rotate(${x * 4} ${x} -13)`} fill="currentColor" stroke="none" />)}
        </g>
      );
  }
}

export function MasteryStamp({ world, root, lesson, day, lang, size = 96, uid, rough = true }: { world: WorldId; root: Root; lesson: number; day?: string; lang: Lang; size?: number; uid: string; rough?: boolean }) {
  return <InkStamp world={world} top={FAMILY_SHORT[root]} bottom={`${WORD[lang]} · ${ROMAN[lesson]}`} when={dotted(day)} seed={`${world}${root}${day ?? ""}`} size={size} uid={uid} rough={rough} motif={<FamilyMotif root={root} />} />;
}
