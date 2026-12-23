/** The blue eye bead: Anatolia's mark on the gate and the world cards. */
export function Nazar({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-22 -22 44 44" aria-hidden>
      <circle r="21" fill="#1d4aa6" />
      <circle r="21" fill="none" stroke="#5f8fe0" strokeWidth="1" />
      <circle r="13.5" fill="#f7f7f2" />
      <circle r="9" fill="#58b4ea" />
      <circle r="4.6" fill="#0d0d12" />
      <ellipse cx="-8" cy="-11" rx="5" ry="2.4" fill="#fff" opacity=".45" transform="rotate(-35 -8 -11)" />
    </svg>
  );
}
