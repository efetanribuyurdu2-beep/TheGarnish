/**
 * Hook-free stamp drawing, shared by the passport's world stamps (PassportStamp), the Mastery
 * Path's family stamps (MasteryStamp) and the Usta card's image, which the server renders
 * (src/lib/masterCard.tsx), so nothing here may use hooks or the browser.
 */
import type { WorldId } from "@/core/types";

/** Each world's ink; the ink is broken up with noise so it reads as pressed by hand. */
export const INK: Record<WorldId, string> = {
  maison: "#9a7a2e",
  anatolia: "#1d3f8f",
  cosmos: "#5b3fc4",
  jazz: "#1f6f63",
  sakura: "#c8102e",
  alchemist: "#7a4a1a",
  tiki: "#b8432e",
  boreal: "#1f4fa8",
  riviera: "#6b1a2a",
};

export type Outline = "circle" | "octagon" | "rect" | "square" | "hexagon" | "oval";
export const OUTLINE: Record<WorldId, Outline> = {
  maison: "octagon",
  anatolia: "circle",
  cosmos: "circle",
  jazz: "rect",
  sakura: "square",
  alchemist: "circle",
  tiki: "circle",
  boreal: "hexagon",
  riviera: "oval",
};

export function Motif({ world }: { world: WorldId }) {
  switch (world) {
    case "maison":
      return (
        <g>
          {[-60, -30, 0, 30, 60].map((a) => <path key={a} d="M0 4 L0 -18" transform={`rotate(${a})`} strokeWidth="1.4" />)}
          <path d="M0 -14 L8 2 L0 16 L-8 2Z" fill="currentColor" stroke="none" />
        </g>
      );
    case "anatolia":
      return (
        <g>
          <circle r="15" strokeWidth="2" />
          <circle r="9.5" strokeWidth="2" />
          <circle r="4.6" fill="currentColor" stroke="none" />
        </g>
      );
    case "cosmos":
      return (
        <g>
          <circle r="8" fill="currentColor" stroke="none" />
          <ellipse rx="17" ry="5" strokeWidth="1.8" transform="rotate(-20)" />
          <path d="M14 -14 l1.2 3 l3 1.2 l-3 1.2 l-1.2 3 l-1.2 -3 l-3 -1.2 l3 -1.2Z" fill="currentColor" stroke="none" />
        </g>
      );
    case "jazz":
      return (
        <g>
          <circle r="15" strokeWidth="2" />
          <circle r="11" strokeWidth=".8" />
          <circle r="7.5" strokeWidth=".8" />
          <circle r="4" fill="currentColor" stroke="none" />
          <path d="M18 -18 L8 -4" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case "sakura":
      return (
        <g fill="currentColor" stroke="none">
          {[0, 72, 144, 216, 288].map((a) => (
            <path key={a} transform={`rotate(${a})`} d="M0 -2 C-7 -6 -8 -14 -3 -17 L0 -14 L3 -17 C8 -14 7 -6 0 -2Z" />
          ))}
        </g>
      );
    case "alchemist":
      return (
        <g strokeWidth="1.6">
          <circle r="16" />
          <rect x="-11" y="-11" width="22" height="22" />
          <path d="M0 -11 L10 7 H-10Z" />
          <circle r="4" />
        </g>
      );
    case "tiki":
      return (
        <g fill="currentColor" stroke="none">
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-8" rx="6" ry="8.4" transform={`rotate(${a})`} />)}
          <circle r="3.4" fill="var(--paper, #f3ecdc)" />
        </g>
      );
    case "boreal":
      return (
        <g strokeWidth="2" strokeLinecap="round">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <path key={a} transform={`rotate(${a})`} d="M0 0 V-17 M0 -9 l-5 -4 M0 -9 l5 -4 M0 -14 l-3 -2.6 M0 -14 l3 -2.6" />
          ))}
        </g>
      );
    case "riviera":
      return (
        <g>
          <path d="M2 -12 C6 -20 14 -20 16 -15 C11 -12 7 -11 2 -12Z" fill="currentColor" stroke="none" />
          <path d="M0 -10 V-16" strokeWidth="1.6" />
          {[[0, -6], [-5, -6], [5, -6], [-2.5, -1.5], [2.5, -1.5], [-7.5, -1.5], [7.5, -1.5], [0, 3], [-5, 3], [5, 3], [-2.5, 7.5], [2.5, 7.5], [0, 12]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.5" fill="currentColor" stroke="none" />
          ))}
        </g>
      );
  }
}

function hash(s: string) {
  let h = 7;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return h;
}

/**
 * The stamp itself, hook-free (the Mastery Path's stamps and the Usta card's image use it too):
 * the world's ink and outline, a motif in the middle, a line above and below, the day.
 */
export function InkStamp({ world, top, bottom, when, motif, seed, size = 120, uid, rough = true, inner = false }: { world: WorldId; top: string; bottom: string; when: string; motif: React.ReactNode; seed: string; size?: number; uid: string; rough?: boolean; inner?: boolean }) {
  const ink = INK[world];
  const outline = OUTLINE[world];
  const rot = (hash(seed) % 29) - 14;
  // round outlines carry their words along the edge (the oval along its own, flatter, curve)
  const curved = outline === "circle" || outline === "oval";
  const oval = outline === "oval";
  // a long name gets smaller, tighter letters so it stays inside the outline
  const long = top.length > 10;
  const topSize = long ? 8.4 : 10;
  const topGap = long ? 1.2 : 2.4;
  const botSize = bottom.length > 9 ? 8 : 9.5;
  const botGap = bottom.length > 9 ? 1.6 : 3;

  return (
    <svg className="pp-stamp" width={size} height={size} viewBox="0 0 120 120" style={inner ? { color: ink } : { color: ink, transform: `rotate(${rot}deg)` }} role="img" aria-label={`${top} · ${bottom}${when ? " · " + when : ""}`}>
      <defs>
        {rough && (
          <filter id={`ink${uid}`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed={hash(seed)} result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.6 0 0 0 2.05" result="m" />
            <feComposite in="SourceGraphic" in2="m" operator="in" />
          </filter>
        )}
        <path id={`top${uid}`} d={oval ? "M16 60 A44 31 0 0 1 104 60" : "M18 60 A42 42 0 0 1 102 60"} />
        <path id={`bot${uid}`} d={oval ? "M12 60 A48 36 0 0 0 108 60" : "M14 60 A46 46 0 0 0 106 60"} />
      </defs>
      {/* inner: tilted inside its own box (an image cannot spill over its edges) */}
      <g transform={inner ? `rotate(${rot} 60 60) translate(60 60) scale(.84) translate(-60 -60)` : undefined}>
      <g filter={rough ? `url(#ink${uid})` : undefined} fill="none" stroke="currentColor" opacity=".9">
        {outline === "circle" && (
          <g>
            <circle cx="60" cy="60" r="56" strokeWidth="3" />
            <circle cx="60" cy="60" r="50" strokeWidth="1" />
            <circle cx="60" cy="60" r="33" strokeWidth="1" />
          </g>
        )}
        {outline === "octagon" && (
          <g>
            <path d="M38 4 H82 L116 38 V82 L82 116 H38 L4 82 V38Z" strokeWidth="3" />
            <path d="M40 10 H80 L110 40 V80 L80 110 H40 L10 80 V40Z" strokeWidth="1" />
          </g>
        )}
        {outline === "rect" && (
          <g>
            <rect x="4" y="16" width="112" height="88" rx="6" strokeWidth="3" />
            <rect x="10" y="22" width="100" height="76" rx="3" strokeWidth="1" />
          </g>
        )}
        {outline === "square" && (
          <g>
            <rect x="8" y="8" width="104" height="104" rx="10" strokeWidth="4" />
            <rect x="15" y="15" width="90" height="90" rx="6" strokeWidth="1" />
          </g>
        )}
        {outline === "hexagon" && (
          <g>
            <path d="M60 3 L110 31.5 V88.5 L60 117 L10 88.5 V31.5Z" strokeWidth="3" />
            <path d="M60 10 L104 35 V85 L60 110 L16 85 V35Z" strokeWidth="1" />
          </g>
        )}
        {outline === "oval" && (
          <g>
            <ellipse cx="60" cy="60" rx="57" ry="44" strokeWidth="3" />
            <ellipse cx="60" cy="60" rx="51" ry="38" strokeWidth="1" />
          </g>
        )}
        <g transform={`translate(60 ${curved ? 58 : 54}) scale(${oval ? 0.66 : curved ? 0.8 : 0.9})`}>
          {motif}
        </g>
        <g fill="currentColor" stroke="none" style={{ fontFamily: "var(--font-body), sans-serif", fontWeight: 600 }}>
          {curved ? (
            <>
              <text fontSize={topSize} letterSpacing={topGap} textAnchor="middle">
                <textPath href={`#top${uid}`} startOffset="50%">{top}</textPath>
              </text>
              <text fontSize={botSize} letterSpacing={botGap} textAnchor="middle">
                <textPath href={`#bot${uid}`} startOffset="50%">{bottom}</textPath>
              </text>
              <text x="60" y={oval ? 80 : 88} fontSize="6.5" textAnchor="middle" letterSpacing="1">{when}</text>
            </>
          ) : (
            <>
              <text x="60" y={outline === "rect" ? 34 : 37} fontSize={outline === "rect" ? topSize : Math.min(topSize, 84 / top.length)} textAnchor="middle" letterSpacing={topGap}>{top}</text>
              <text x="60" y={outline === "rect" ? 91 : 90} fontSize={outline === "rect" ? botSize : Math.min(botSize, 84 / bottom.length)} textAnchor="middle" letterSpacing={botGap}>{bottom}</text>
              <text x="60" y={outline === "rect" ? 80 : 81} fontSize="6.5" textAnchor="middle" letterSpacing="1">{when}</text>
            </>
          )}
        </g>
      </g>
      </g>
    </svg>
  );
}
