/**
 * PROTOTYPE: one line-icon set on a 24 px grid for the home page's tools, in place of the system-font signs
 * (❦ ⚖ ⚘ ✧ ◈ ◇ ☾ ▼ ✪) the feature tiles use today. Stroke 1.5 at 24 px (scaled with the icon, so a 26 px icon draws
 * ~1.6 px), round caps and joins, optical centre on 12,12; the colour is the world's (currentColor).
 */
export type IconId = "cellar" | "atelier" | "bar" | "glass" | "lineage" | "concierge" | "shot" | "mastery" | "book" | "fal";

const P: Record<IconId, React.ReactNode> = {
  cellar: (
    <>
      <path d="M10 2.75h4M10.5 2.75v4.1c0 .8-.4 1.4-1 1.9C8.6 9.5 8 10.4 8 11.7v7.8c0 .97.78 1.75 1.75 1.75h4.5c.97 0 1.75-.78 1.75-1.75v-7.8c0-1.3-.6-2.2-1.5-2.95-.6-.5-1-1.1-1-1.9v-4.1" />
      <path d="M8 13.5h8M8 18h8" />
    </>
  ),
  atelier: (
    <>
      <path d="M10 2.75h4M9.25 5.25h5.5M9.6 5.25 9 8.25h6l-.6-3" />
      <path d="M8 8.25h8l-1.15 11.5a1.75 1.75 0 0 1-1.74 1.5h-2.22a1.75 1.75 0 0 1-1.74-1.5Z" />
      <path d="M8.6 13h6.8" />
    </>
  ),
  bar: (
    <>
      <path d="M3 21.25h18M3 13.75h18" />
      <path d="M6.25 13.75v-4l.85-1.3V6.25h1.3v2.2l.85 1.3v4M13.5 13.75V8.5h3v5.25M6.5 21.25v-3.75h2.5v3.75M13 21.25v-3h4v3" />
    </>
  ),
  glass: (
    <>
      <path d="M5 5.75h14l-1.55 13.6a1.75 1.75 0 0 1-1.74 1.55H8.29a1.75 1.75 0 0 1-1.74-1.55Z" />
      <path d="m9.25 11.75 2.75-1.4 2.75 1.4v3.3L12 16.45l-2.75-1.4ZM9.25 11.75 12 13.15l2.75-1.4M12 13.15v3.3" />
    </>
  ),
  lineage: (
    <>
      <circle cx="12" cy="19.5" r="1.75" />
      <circle cx="6" cy="5.5" r="1.75" />
      <circle cx="18" cy="5.5" r="1.75" />
      <circle cx="12" cy="5.5" r="1.75" />
      <path d="M12 17.75V7.25M12 12.5c-3.5 0-6-1.6-6-5.25M12 12.5c3.5 0 6-1.6 6-5.25" />
    </>
  ),
  concierge: (
    <>
      <path d="M3.5 18.25h17M5.25 18.25a6.75 6.75 0 0 1 13.5 0M12 11.5V9.75M10.25 9.75h3.5" />
    </>
  ),
  shot: (
    <>
      <path d="M6.75 4.25h10.5l-1.5 15.1a1.75 1.75 0 0 1-1.74 1.58h-4.02a1.75 1.75 0 0 1-1.74-1.58Z" />
      <path d="M7.45 11.25h9.1" />
    </>
  ),
  mastery: (
    <>
      <circle cx="12" cy="9.5" r="6" />
      <circle cx="12" cy="9.5" r="3.25" />
      <path d="m8.4 14.3-1.6 6.95L12 19.1l5.2 2.15-1.6-6.95" />
    </>
  ),
  book: (
    <>
      <path d="M12 6.25c-1.9-1.6-4.6-2.3-8.25-2v13.5c3.65-.3 6.35.4 8.25 2 1.9-1.6 4.6-2.3 8.25-2V4.25c-3.65-.3-6.35.4-8.25 2ZM12 6.25v13.5" />
    </>
  ),
  fal: (
    <>
      <rect x="10" y="3.75" width="9" height="13.5" rx="1.5" transform="rotate(12 14.5 10.5)" />
      <rect x="4.75" y="6" width="9" height="13.5" rx="1.5" transform="rotate(-8 9.25 12.75)" />
      <path d="m9.3 10.4.75 1.85 1.85.75-1.85.75-.75 1.85-.75-1.85-1.85-.75 1.85-.75Z" />
    </>
  ),
};

export function Icon({ id, size = 24 }: { id: IconId; size?: number }) {
  return (
    <svg className={`ph-icon ph-icon-${id}`} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {P[id]}
    </svg>
  );
}
