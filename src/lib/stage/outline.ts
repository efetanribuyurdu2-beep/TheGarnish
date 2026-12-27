/**
 * The outline of the vessel up to `to` (a step of its profile, 0–40), as half widths at 41 heights from the lowest point
 * seen (`foot`) to that ring's middle. Seen from a little above, a round glass is wider on the screen than its own ring at
 * that height wherever it opens upwards, and its bottom hangs below its middle: the outline is the widest of all the
 * ellipses crossing the row. A snifter's belly and an orb's floor showed it.
 */
export function outline(p: number[][], to: number): { foot: number; w: number[] } {
  const at = (t: number) => {
    const i = Math.min(39, Math.floor(t));
    return [0, 1, 2].map((k) => p[i][k] + (p[i + 1][k] - p[i][k]) * (t - i));
  };
  const rings = Array.from({ length: 81 }, (_, i) => at((to * i) / 80));
  const foot = Math.max(...rings.map(([cy, , ry]) => cy + ry));
  const top = rings[80][0];
  const w = Array.from({ length: 41 }, (_, i) => {
    const y = foot + ((top - foot) * i) / 40;
    let best = 0;
    rings.forEach(([cy, half, ry], n) => {
      const k = Math.abs(y - cy) < 1e-9 ? 0 : (y - cy) / Math.max(ry, 1e-4);
      if (k >= 0 && k < 1) best = Math.max(best, half * Math.sqrt(1 - k * k));
      // a wall between two rings
      const next = rings[n + 1];
      if (next && y <= cy && y >= next[0]) best = Math.max(best, half + ((next[1] - half) * (cy - y)) / Math.max(cy - next[0], 1e-6));
    });
    return best;
  });
  return { foot, w };
}
