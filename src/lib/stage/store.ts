import type { Stage } from "@/lib/stage/engine";

/** Something standing on the bar. x: to the right, y: away from us, both in glass widths. */
export interface StageItem {
  /** stays the same while the thing stays on the bar: a changed place is a move, not a new thing */
  k: string;
  t: "d" | "b" | "p" | "live";
  id: string;
  x?: number;
  y?: number;
  s?: number;
  /** brightness */
  b?: number;
  o?: number;
  z?: number | null;
  r?: number;
  lift?: number;
  /** the glass's own colour, thrown on the bar */
  glow?: string;
}
/** where the drink stands on the screen (0–1), how close we are, how much light: phone and desktop */
export type Look = [number, number, number, number];
export interface StageScene {
  at: string;
  look: (wide: boolean, h: number) => Look;
  items: (wide: boolean) => StageItem[];
  tap?: (item: StageItem) => void;
  /** on a phone the picture may leave the foot of the screen, so the glasses stand as high as `look` asks (the words cover the gap) */
  rise?: boolean;
}

/** the rooms that are dim by nature keep more of their light behind a page */
const DIM = new Set(["maison", "alchemist", "cosmos", "jazz"]);
const REST: StageScene = { at: "page", look: () => [0.5, 0.7, 1, DIM.has(document.documentElement.dataset.world ?? "") ? 0.95 : 0.76], items: () => [] };
let scene: StageScene = REST;
let engine: Stage | null = null;
const waiting = new Set<(e: Stage) => void>();

/** what a page puts on the bar; the engine moves everything there (null: an ordinary page, the room in the dark) */
export function setScene(s: StageScene | null) {
  scene = s ?? REST;
  engine?.show(scene);
  watching.forEach((f) => f());
}
const watching = new Set<() => void>();
/** told when a page puts something else on the bar */
export function onScene(f: () => void): () => void {
  watching.add(f);
  return () => void watching.delete(f);
}
export const currentScene = () => scene;
export function setEngine(e: Stage | null) {
  engine = e;
  if (e) {
    e.show(scene);
    waiting.forEach((f) => f(e));
    waiting.clear();
  }
}
export const getEngine = () => engine;
/** once the room is there (it starts after the page has woken up) */
export function whenEngine(f: (e: Stage) => void): () => void {
  if (engine) f(engine);
  else waiting.add(f);
  return () => waiting.delete(f);
}
