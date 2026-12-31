/**
 * How sharp the room can afford to be on this phone. Pure, so it can be tested in Node (tests/pace.test.mjs).
 *
 * The engine tells it the time between frames. When a window of them comes slower than a screen's own 60 a second, the
 * room is drawn a step softer; at the last step it also stops living by itself (it still answers a hand and a page). A
 * step that changed nothing was not the room's fault (a phone saving its battery draws 30 a second whatever we do): it is
 * taken back and nothing more is tried.
 */
export const SHARP = [1, 0.75, 0.55, 0.55] as const;
/** frames in a window, the mean gap (ms) still called smooth, and a gap that says nothing (a hidden tab, a page loading) */
export const WINDOW = 40;
export const SMOOTH = 20.5;
const BREAK = 220;
/** slow frames fill a window by their time (ms) as well; a mean gap that is far too slow */
const LONG = 900;
const FAR = 40;

export class Pace {
  private sum = 0;
  private n = 0;
  private before = 0;
  private was = 0;
  private done = false;
  step: number;
  constructor(step = 0) {
    this.step = step;
  }

  get sharp(): number {
    return SHARP[this.step];
  }
  /** the room lives by itself: water, snow, a flame */
  get alive(): boolean {
    return this.step < SHARP.length - 1;
  }
  /** what is under way says nothing about the next frames (another page, another room) */
  forget() {
    this.sum = this.n = 0;
  }
  /** true when the step has changed */
  push(gap: number): boolean {
    if (gap <= 0 || gap > BREAK) {
      this.forget();
      return false;
    }
    this.sum += gap;
    if (++this.n < WINDOW && (this.n < 12 || this.sum < LONG)) return false;
    const mean = this.sum / this.n;
    this.forget();
    // (at the last step the room rests by itself: only its busiest frames are seen here)
    if (this.done || mean <= SMOOTH || !this.alive) return false;
    if (this.before && mean > this.before * 0.93) {
      this.done = true;
      this.step = this.was;
      return true;
    }
    this.before = mean;
    this.was = this.step;
    // far behind: two steps at once, or it would stumble for seconds before it runs
    this.step = Math.min(SHARP.length - 1, this.step + (mean > FAR ? 2 : 1));
    return true;
  }
}
