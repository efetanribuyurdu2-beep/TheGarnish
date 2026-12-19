/**
 * How sharp an effect can afford to be on this device. Pure, so it can be tested in Node.
 *
 * Every effect draws into a canvas smaller than the screen (`scale` of its CSS pixels, times at most the device's
 * pixel ratio) and the browser stretches it. After each window of frames the loop asks `nextScale`: if the frames
 * came too slowly, a step down; at the bottom step the effect stops and the page keeps its drawn backdrop.
 */
export const STEPS = [1, 0.75, 0.5, 0.35] as const;

/** Frames timed before a verdict, and the slowest median frame (ms) still called smooth at each target rate. */
export const WINDOW = 45;
export const BUDGET = { 60: 22, 30: 40 } as const;

export function median(xs: number[]): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/**
 * The next scale after a window of frame times: the same when smooth, the next step down when slow, null when the
 * last step was slow too (stop). A window with a long gap in it (the tab was hidden, the phone locked: a frame over
 * 250 ms) says nothing about the effect and keeps the scale.
 */
export function nextScale(times: number[], scale: number, fps: 30 | 60 = 60): number | null {
  if (times.length < WINDOW || times.some((t) => t > 250)) return scale;
  if (median(times) <= BUDGET[fps]) return scale;
  const i = STEPS.findIndex((s) => s <= scale + 1e-9);
  const next = STEPS[i + 1];
  return next === undefined ? null : next;
}

/** The canvas's pixel size for a box of CSS pixels: never above 2 device pixels per CSS pixel, never zero. */
export function canvasSize(cssW: number, cssH: number, dpr: number, scale: number): [number, number] {
  const k = Math.min(dpr || 1, 2) * scale;
  return [Math.max(1, Math.round(cssW * k)), Math.max(1, Math.round(cssH * k))];
}
