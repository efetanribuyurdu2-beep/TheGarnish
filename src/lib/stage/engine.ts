import type { Lang, WorldId } from "@/core/types";
import { WORLD_IDS } from "@/lib/prefsCookie";
import { BOTTLE, bottleUrl, depthUrl, DRINK, drinkUrl, loadBitmap, loadPic, PLATE, PROP, propUrl, roomUrl, type Cut, type Picture, type RoomId } from "@/lib/stage/assets";
import { Pace } from "@/lib/stage/pace";
import { RoomGl } from "@/lib/stage/roomGl";
import { shade } from "@/lib/stage/shade";
import type { StageItem, StageScene } from "@/lib/stage/store";

/**
 * The room behind every page, and what stands on its bar.
 *
 * The room is one picture with its depth, drawn by WebGL (roomGl.ts); a drink or a bottle is a cut-out picture placed
 * on it by the plate's own measure: `place()` knows where the bar's surface runs in each picture, so everything stands on
 * it with its shadow and reflection. Without WebGL the picture itself stays (the server draws it) and the things still
 * stand where they should. An ordinary page keeps the room dark and still: once it has settled nothing is drawn.
 *
 * Frames: 60 a second while something moves, half while the room only breathes (in Sakura and Boreal petals and snow
 * fall: 60), none once a page has risen over the bar. A phone that cannot keep up gets a softer room (pace.ts).
 */

/** how far back the bar reaches in each room, in glass widths */
export const DEEP: Record<WorldId, number> = { maison: 3.2, anatolia: 3.2, cosmos: 2.8, jazz: 3.2, sakura: 3.2, alchemist: 3.2, tiki: 3.2, boreal: 3.2, riviera: 3.2 };
/** the horizon, and the flame or lamp that breathes, per picture (phone, desktop) */
const LIFE: Record<WorldId, { p: number[]; d: number[] }> = {
  maison: { p: [0, 0.82, 0.07], d: [0, 0.17, 0.17] },
  anatolia: { p: [0.47, 0, 0], d: [0.4, 0, 0] },
  cosmos: { p: [0, 0, 0], d: [0, 0, 0] },
  jazz: { p: [0, 0.07, 0.28], d: [0, 0.09, 0.1] },
  sakura: { p: [0, 0, 0], d: [0, 0, 0] },
  alchemist: { p: [0, 0.15, 0.4], d: [0, 0.25, 0.3] },
  tiki: { p: [0.46, 0, 0], d: [0.4, 0.026, 0.01] },
  boreal: { p: [0.47, 0.19, 0.5], d: [0.395, 0.177, 0.5] },
  riviera: { p: [0.47, 0, 0], d: [0.405, 0, 0] },
};
/** css pixels per glass width a thing is laid out at; the transform does the rest */
export const UNIT = 180;
/** how much the depth of a room opens as it slides past, and how far a light in the hand reaches */
const SLIDE = 0.15;
const REACH = 9;
const LIVE_CUT: Cut = [2, 2.9, 0.5, 0.937, 1.6, 0.38];
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

interface Pose {
  x: number;
  y: number;
  s: number;
  o: number;
  b: number;
  r: number;
  lift: number;
}
export interface Sprite extends Pose {
  item: StageItem;
  m: Cut;
  el: HTMLDivElement;
  w: number;
  h: number;
  now: Pose;
  z: number | null;
  /** on the screen: the foot, and pixels per glass width */
  X: number;
  Y: number;
  ppu: number;
  gone: boolean;
  /** an animation has it: the page's own places wait */
  held?: boolean;
  last: { z?: number; b?: number; on?: number; t?: string; o?: string };
}

/** pixels of the canvas for each css pixel: more than this nobody sees, the picture itself has no more */
const FINE = 1.5;
/** screenshots drawn without a graphics card stay sharp */
const KEEP = () => !!(window as { __atmosKeep?: boolean }).__atmosKeep;
/** how sharp the last page could be on this device: the next one starts there */
const KEPT = "garnish:sharp";
const kept = () => {
  try {
    return clamp(Math.round(Number(sessionStorage.getItem(KEPT)) || 0), 0, 3);
  } catch {
    return 0;
  }
};

export class Stage {
  world: WorldId;
  /** its picture: the world's own, or Maison's in another stone */
  private look: RoomId;
  sprites: Sprite[] = [];
  /** the bottles' labels are read in this language */
  private lang = document.documentElement.lang as Lang;
  /** called every frame with dt and seconds: the live glass, a pour. True while it moves */
  ticks = new Set<(dt: number, t: number) => boolean>();
  readonly calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  private wideQ = matchMedia("(min-width: 860px)");
  private gl: RoomGl | null = null;
  /** the room's picture is here, and its size */
  private pic: { w: number; h: number } | null = null;
  private depth: ImageData | null = null;
  private scene: StageScene | null = null;
  private now = { L: 0, K: 1, x: 0, y: 0, sx: 0.5, sy: 0.68, g: -1, f: 0 };
  private to = { L: 0, K: 1, x: 0, y: 0, sx: 0.5, sy: 0.68 };
  private cam = { W: 1, H: 1, sp: [1, 1], C: [0.5, 0.5], S: [0.5, 0.5], K: 1, M: [0, 0] };
  /** the box in css pixels, kept so that no frame has to ask the page for it */
  private W = 1;
  private H = 1;
  private last = 0;
  private beat = 0;
  /** the room's own time: it stands still while nothing is drawn */
  private clock = 3;
  readonly pace = new Pace(kept());
  private judge = 0;
  private idle = false;
  /** the room itself has to follow in the very next frame: a light in the hand, the entry sliding */
  private stir = false;
  private quiet = 0;
  private raf = 0;
  private turn = 0;
  private dark = false;
  private off: (() => void)[] = [];
  /** the entry's rooms stand side by side (Gate.tsx): how far this one is from the middle of the screen, in screens */
  private side: number | null = null;
  private drawn = 0;
  /** a light carried in the hand while the lamps are out: where (0–1 of the screen) and how strong */
  private hand = { x: 0.5, y: 0.5, on: 0, to: 0 };
  /** nothing is drawn while something else covers this room */
  private asleep = false;

  constructor(
    private root: HTMLElement,
    private box: HTMLElement,
    readonly canvas: HTMLCanvasElement,
    readonly bar: HTMLElement,
    world: WorldId,
  ) {
    this.world = this.look = world;
    this.gl = RoomGl.on(canvas);
    const size = () => {
      this.W = Math.max(1, box.clientWidth);
      this.H = Math.max(1, box.clientHeight);
      this.wake();
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(box);
    this.off.push(() => ro.disconnect());
    const on = <T extends Event>(t: EventTarget, n: string, f: (e: T) => void) => {
      t.addEventListener(n, f as EventListener, { passive: true });
      this.off.push(() => t.removeEventListener(n, f as EventListener));
    };
    on<PointerEvent>(window, "pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      this.to.x = (e.clientX / innerWidth - 0.5) * 2;
      this.to.y = (e.clientY / innerHeight - 0.5) * 2;
      this.wake();
    });
    // an ordinary page scrolls over a room that stands still
    on(window, "scroll", () => {
      if (!this.still) this.wake();
    });
    on(document, "visibilitychange", () => this.wake());
    on(this.wideQ, "change", () => {
      this.pic = null;
      void this.room(this.world, this.look);
      if (this.scene) this.show(this.scene);
    });
    if (this.gl) {
      const lost = (e: Event) => {
        e.preventDefault();
        this.gl = null;
        this.root.dataset.gl = "0";
      };
      this.canvas.addEventListener("webglcontextlost", lost);
      this.off.push(() => this.canvas.removeEventListener("webglcontextlost", lost));
    }
    this.wake(); // never a second loop beside the first
  }

  get wide() {
    return this.wideQ.matches;
  }
  /** a page that rises over the bar on a phone */
  private get near() {
    return this.scene?.at === "drink" || this.scene?.at === "lab";
  }
  get size(): "p" | "d" {
    return this.wide ? "d" : "p";
  }

  /** the light comes up on a world's room */
  async room(world: WorldId, look: RoomId = world) {
    const my = ++this.turn;
    const changed = look !== this.look || !this.pic;
    this.world = world;
    this.look = look;
    if (changed && this.side !== null) {
      this.drawn = 0;
      this.root.dataset.on = "0"; // until it is here, the slide's own picture shows
    }
    const size = this.size;
    let a: Picture, z: Picture;
    try {
      [a, z] = await Promise.all([loadBitmap(roomUrl(look, size)), loadBitmap(depthUrl(world, size))]);
    } catch {
      return;
    }
    if (my !== this.turn || size !== this.size) return;
    this.gl?.set(a, z);
    const c = document.createElement("canvas");
    c.width = z.width;
    c.height = z.height;
    const x = c.getContext("2d", { willReadFrequently: true });
    if (x) {
      x.drawImage(z, 0, 0);
      this.depth = x.getImageData(0, 0, c.width, c.height);
    }
    this.pic = { w: a.width, h: a.height };
    if ("close" in a) a.close();
    if ("close" in z) z.close();
    if (changed) this.now.g = -1;
    this.root.dataset.gl = this.gl ? "1" : "0";
    this.settle();
    if (this.scene) this.show(this.scene);
    this.wake();
  }

  /** a page or a room has just come: its first second says nothing about how fast this phone draws */
  private settle() {
    this.judge = performance.now() + 1600;
    this.pace.forget();
  }
  /** put a scene on the bar: what stays moves, what is new fades in, the rest leaves */
  show(scene: StageScene) {
    const fresh = this.scene?.at !== scene.at;
    this.scene = scene;
    const [sx, sy, K, L] = scene.look(this.wide, innerHeight);
    Object.assign(this.to, { sx, sy, K, L: this.dark ? 0 : L });
    if (fresh) this.settle();
    if (fresh && scene.at !== "page") {
      this.now.sx = sx;
      this.now.sy = sy;
    }
    const items = scene.items(this.wide);
    const keep = new Set(items.map((i) => i.k));
    for (const s of this.sprites) if (!keep.has(s.item.k)) this.leave(s);
    for (const i of items) {
      const s = this.sprites.find((q) => q.item.k === i.k && !q.gone && q.item.id === i.id);
      if (!s) {
        const old = this.sprites.find((q) => q.item.k === i.k && !q.gone);
        if (old) this.leave(old);
        this.add(i);
      } else {
        s.item = i;
        if (!s.held) this.set(s, i);
      }
    }
    this.wake();
  }
  /** the site is read in another language: the bottles on the bar turn their other label */
  speak(lang: Lang) {
    if (lang === this.lang) return;
    this.lang = lang;
    for (const s of this.sprites) if (s.item.t === "b") s.el.querySelectorAll("img").forEach((e) => (e.src = bottleUrl(s.item.id, lang)));
  }
  private set(s: Sprite, i: StageItem) {
    s.x = i.x ?? 0;
    s.y = i.y ?? 0;
    s.s = i.s ?? 1;
    s.o = i.o ?? 1;
    // what stands further back takes a little less light; by day hardly less, or its drink turns to dishwater
    const day = this.world === "sakura" ? 1.12 : this.world === "riviera" ? 1.04 : 0;
    s.b = (1 - (1 - (i.b ?? 1)) * (day ? 0.25 : 0.55)) * (day || 1);
    s.r = i.r ?? 0;
    s.lift = i.lift ?? 0;
    s.z = i.z ?? null;
  }
  find(k: string) {
    return this.sprites.find((s) => s.item.k === k && !s.gone);
  }
  /** a page's place for it again, after an animation */
  release(s: Sprite) {
    s.held = false;
    this.set(s, s.item);
    this.wake();
  }
  private add(i: StageItem) {
    const m = i.t === "live" ? LIVE_CUT : { d: DRINK, b: BOTTLE, p: PROP }[i.t][i.id];
    if (!m) return;
    const el = document.createElement("div");
    el.className = `sp sp-${i.t}`;
    const w = m[0] * UNIT;
    const h = m[1] * UNIT;
    const url = i.t === "live" ? "" : { d: drinkUrl, b: (id: string) => bottleUrl(id, this.lang), p: propUrl }[i.t](i.id);
    const foot = `${m[2] * 100}% ${m[3] * 100}%`;
    el.style.cssText = `width:${w}px;height:${h}px;transform-origin:${foot}`;
    const F = 2 * (m[5] || 0.35) * UNIT;
    const X = m[2] * w;
    const Y = m[3] * h;
    const part = (cls: string, fw: number, fh: number, dy: number, glow?: string) => {
      const e = document.createElement("i");
      e.className = cls;
      e.style.cssText = `width:${F * fw}px;height:${F * fh}px;left:${X - (F * fw) / 2}px;top:${Y - F * dy}px${glow ? `;--g:${glow}` : ""}`;
      el.append(e);
    };
    const img = (cls: string, origin?: string) => {
      const e = document.createElement("img");
      e.className = cls;
      e.alt = "";
      e.decoding = "async";
      e.src = url;
      if (origin) e.style.transformOrigin = origin;
      el.append(e);
    };
    part("am", 2.7, 0.82, 0.36);
    if (url) {
      const cast = document.createElement("canvas");
      cast.className = "cs";
      cast.style.transformOrigin = foot;
      el.append(cast);
      loadPic(url).then((pic) => shade(cast, url, pic, w, h), () => cast.remove());
    }
    part("sh", 1.2, 0.33, 0.15);
    if (i.glow) part("ca", 1.25, 0.4, 0.02, i.glow);
    if (url) {
      img("rf", `50% ${m[3] * 100}%`);
      img("");
    }
    this.bar.append(el);
    const p: Pose = { x: 0, y: 0, s: 1, o: 1, b: 1, r: 0, lift: 0 };
    const s: Sprite = { ...p, item: i, m, el, w, h, now: { ...p }, z: null, X: 0, Y: 0, ppu: UNIT, gone: false, last: {} };
    this.set(s, i);
    s.now = { x: s.x, y: s.y, s: s.s, o: 0, b: s.b, r: s.r, lift: s.lift };
    this.sprites.push(s);
  }
  private leave(s: Sprite) {
    s.gone = true;
    s.o = 0;
    setTimeout(() => {
      s.el.remove();
      this.sprites = this.sprites.filter((q) => q !== s);
    }, 450);
  }

  /** the lights go out under a journey's curtain, and come up in the next world */
  lights(on: boolean) {
    this.dark = !on;
    const L = this.scene?.look(this.wide, innerHeight)[3] ?? 0.34;
    this.to.L = on ? L : 0;
    this.wake();
  }
  /** the lights are simply on: the entry hands over a room that is already lit */
  arrive() {
    this.dark = false;
    this.now.L = this.to.L = this.scene?.look(this.wide, innerHeight)[3] ?? 1;
    this.wake();
  }
  /** covered by something else: stop drawing */
  sleep(on: boolean) {
    this.asleep = on;
    if (!on) this.wake();
  }
  /** where this room is while the entry slides from one to the next (0: in front of us, ±1: beside the screen) */
  slide(o: number) {
    if (o === this.side) return;
    this.side = o;
    this.stir = true;
    this.wake();
  }
  /** the light in the visitor's hand (0–1 of the screen; `on` 0 puts it out) */
  lantern(x: number, y: number, on: number) {
    Object.assign(this.hand, { x, y, to: on });
    this.stir = true;
    this.wake();
  }
  /** a glint passes over the bar */
  glint() {
    this.now.g = -0.6;
    this.wake();
  }
  wake() {
    this.quiet = 0;
    this.idle = false;
    if (this.raf || document.hidden) return;
    this.beat = 0; // it was asleep: that gap is nobody's fault
    this.raf = requestAnimationFrame(this.frame);
  }

  /** a place on the bar, in the picture's own measure, and how wide a glass is there */
  private place(y: number): [number, number, number] {
    const p = PLATE[`${this.world}-${this.size}`];
    const a = p["0"];
    const b = p["1.8"];
    const w = 1 / (1 / a[2] + ((1 / b[2] - 1 / a[2]) * y) / 1.8);
    const t = (w - a[2]) / (b[2] - a[2]);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, w];
  }
  private under(u: number, v: number) {
    const d = this.depth;
    if (!d) return 0.62;
    const i = clamp(Math.round(u * d.width), 0, d.width - 1);
    const j = clamp(Math.round(v * d.height), 0, d.height - 1);
    return d.data[(j * d.width + i) * 4] / 255;
  }
  private aim(W: number, H: number) {
    const pic = this.pic!;
    const n = this.now;
    const ia = pic.w / pic.h;
    const ca = W / H;
    const sp = ca > ia ? [1, ia / ca] : [ca / ia, 1];
    const z = 1.035 * (1 + (n.K - 1) * 0.84);
    const b = PLATE[`${this.world}-${this.size}`]["0"];
    const s = [n.sx, n.sy];
    const low = !this.wide && this.near ? (this.scene?.at === "lab" ? 0.32 : 0.22) : 0;
    const C = [0, 1].map((i) => {
      const lo = (s[i] * sp[i]) / z + 0.012;
      const hi = 1 - ((1 - s[i]) * sp[i]) / z - 0.012 + (i ? low : 0);
      return lo > hi ? (lo + hi) / 2 : clamp(b[i], lo, hi);
    });
    const T = this.clock;
    const idle = this.calm || this.still || !this.pace.alive ? 0 : 1;
    this.cam = { W, H, sp, C, S: s, K: n.K, M: [0.022 * (n.x + idle * Math.sin(T * 0.31) * 0.45) - SLIDE * (this.side ?? 0), 0.014 * (n.y + idle * Math.sin(T * 0.23) * 0.4)] };
  }
  /** where a place on the bar is on the screen */
  at(x: number, y: number): [number, number, number] {
    const c = this.cam;
    const [u, v, w] = this.place(y);
    const d = this.under(u + x * w, v);
    const z = 1.035 * (1 + (c.K - 1) * (0.84 + 0.18 * clamp(d / 0.75, 0, 1)));
    return [
      (c.S[0] + ((u + x * w - c.C[0] - c.M[0] * (d - 0.62)) * z) / c.sp[0]) * c.W,
      (c.S[1] + ((v - c.C[1] - c.M[1] * (d - 0.62)) * z) / c.sp[1]) * c.H,
      ((w * z) / c.sp[0]) * c.W,
    ];
  }
  /** an ordinary page: the room is only a dark ground, nothing in it moves by itself */
  private get still() {
    return !this.scene || this.scene.at === "page";
  }

  private frame = (t: number) => {
    this.raf = 0;
    if (document.hidden || this.asleep) return;
    // a room beside the screen: once drawn it waits there
    const beside = this.side !== null && Math.abs(this.side) > 0.995;
    if (beside && this.drawn > 8) return;
    if (!this.pic) {
      this.raf = requestAnimationFrame(this.frame);
      return;
    }
    // every beat of the screen is timed, drawn or not: a room too heavy for this phone holds them all up
    const beat = t - this.beat;
    this.beat = t;
    if (!this.still && t > this.judge && !KEEP() && this.pace.push(beat)) {
      try {
        sessionStorage.setItem(KEPT, String(this.pace.step));
      } catch {}
    }
    const gap = t - this.last;
    // 60 a second is plenty (a 120 Hz screen draws every second beat); a room that only breathes takes half of that
    if (gap < (this.idle && this.world !== "sakura" && this.world !== "boreal" ? 30 : 11)) {
      this.raf = requestAnimationFrame(this.frame);
      return;
    }
    const dt = Math.min(0.05, gap / 1000 || 0.016);
    if (!this.calm) this.clock = (this.clock + dt) % 1000;
    // the lamps keep the clock: a slow phone sees them come up in the same second and a half
    const real = gap > 900 ? 0.016 : gap / 1000 || 0.016;
    this.last = t;
    const n = this.now;
    const to = this.to;
    let move = 0;
    const ease = (k: "K" | "sx" | "sy" | "x" | "y", s: number) => {
      const d = to[k] - n[k];
      move = Math.max(move, Math.abs(d));
      n[k] += d * (this.calm ? 1 : 1 - Math.exp(-dt * s));
    };
    const vh = innerHeight;
    const y = scrollY;
    // the page rises over the bar: the light goes down with it
    const down = this.still ? 0 : clamp(y / (vh * (this.near && !this.wide ? 1.1 : 0.8)), 0, 1);
    // Sakura is written in dark ink on daylight: its room never goes dark, not while it opens nor under the page
    const day = this.world === "sakura";
    if (day && to.L) n.L = Math.max(n.L, 0.72 * to.L);
    // the next room along is dim; its lamps come up as it is pulled in
    const near = this.side === null ? 1 : 1 - 0.62 * Math.min(1, Math.abs(this.side));
    const goal = near * (day || this.still || (this.wide && this.scene?.at !== "home") ? to.L : to.L * (1 - 0.68 * down));
    move = Math.max(move, Math.abs(goal - n.L));
    n.L = this.calm ? goal : n.L < goal ? Math.min(goal, n.L + real / 1.5) : Math.max(goal, n.L - real / 0.34);
    (["K", "sx", "sy", "x", "y"] as const).forEach((k) => ease(k, 3));
    if (n.g < 3) {
      n.g += dt * 0.75;
      if (!this.still) move = 1;
    }
    const { W, H } = this;
    this.aim(W, H);
    let lift = 0;
    if (this.near && !this.wide) {
      // the page's own scroll comes a beat late: followed softly it is a glide, followed exactly it trembles
      const up = -Math.min(y * 0.3, 240);
      lift = this.calm || Math.abs(up - n.f) < 0.3 ? up : n.f + (up - n.f) * (1 - Math.exp(-dt * 14));
      move = Math.max(move, Math.abs(up - lift) / H);
    }
    if (this.scene?.at === "gate" && !this.wide) {
      const up = this.scene.rise ? Math.min(0, n.sy * H - this.at(0, 0)[1]) : 0;
      lift = Math.abs(up - n.f) < 0.3 || beside || this.calm ? up : n.f + (up - n.f) * (1 - Math.exp(-dt * 4));
      move = Math.max(move, Math.abs(up - lift) / H);
    }
    if (lift !== n.f) {
      n.f = lift;
      this.box.style.transform = lift ? `translate3d(0,${lift}px,0)` : "";
    }
    // a glass fills while the room only breathes: the room takes every second frame
    this.quiet++;
    this.drawn++;
    if (this.gl && (move > 0.002 || this.stir || this.idle || this.drawn % 2)) this.draw(W, H);
    this.stir = false;
    // on the home page the drinks make room for what is written below
    const fade = this.scene?.at === "home" ? 1 - clamp((y / vh - 0.12) / 0.4, 0, 1) : 1;
    const hand = this.hand;
    hand.on += (hand.to - hand.on) * (1 - Math.exp(-dt * 4));
    move = Math.max(move, Math.abs(hand.to - hand.on));
    const lit = this.scene?.at === "gate" ? 1 : Math.min(1, (to.L ? n.L / Math.max(0.3, to.L) : n.L) * 1.25) * fade;
    const k = this.calm || beside ? 1 : 1 - Math.exp(-dt * 6);
    for (const s of this.sprites) move = Math.max(move, this.stand(s, k, lit));
    let work = false;
    this.ticks.forEach((f) => (work = f(dt, t / 1000) || work));
    // nothing to see any more: an ordinary page, a page that has risen over the bar, a phone that cannot keep up
    if (move > 0.0015 || work) this.quiet = 0;
    else if (this.quiet > 6 && !this.ticks.size && (this.still || this.dark || !this.pace.alive || (down >= 1 && goal < to.L))) {
      // at rest there is time for one sharp picture
      if (this.gl && this.pace.step && !this.dark) this.draw(W, H, 1);
      return;
    }
    this.idle = this.quiet > 6;
    this.raf = requestAnimationFrame(this.frame);
  };
  private stand(s: Sprite, k: number, lit: number) {
    const n = s.now;
    let move = 0;
    for (const q of ["x", "y", "s", "o", "b", "r", "lift"] as const) {
      const d = s[q] - n[q];
      move = Math.max(move, Math.abs(d));
      n[q] += d * k;
    }
    const [X, Y, w] = this.at(n.x, n.y);
    s.X = X;
    s.Y = Y;
    s.ppu = w * n.s;
    const st = s.el.style;
    const tr = `translate3d(${(X - s.m[2] * s.w).toFixed(2)}px,${(Y - s.m[3] * s.h - n.lift).toFixed(2)}px,0) scale(${(s.ppu / UNIT).toFixed(4)}) rotate(${n.r.toFixed(2)}deg)`;
    if (tr !== s.last.t) st.transform = s.last.t = tr;
    const op = (n.o * lit).toFixed(3);
    if (op !== s.last.o) st.opacity = s.last.o = op;
    const z = s.z ?? Math.round(100 - n.y * 10);
    if (z !== s.last.z) st.zIndex = String((s.last.z = z));
    // in the entry the lamps are out or coming up: a thing takes the light that falls on it (a cup of china does not turn to glass)
    let lamp = 1;
    if (this.scene?.at === "gate") {
      const l = clamp((this.now.L - 0.08) / 0.7, 0, 1);
      lamp = 0.12 + 0.88 * l * l * (3 - 2 * l);
      const h = this.hand;
      if (h.on > 0.01) {
        const ex = (X / this.cam.W - h.x) * (this.cam.W / this.cam.H);
        const ey = (Y - s.m[1] * s.ppu * 0.5) / this.cam.H - h.y;
        lamp = Math.max(lamp, h.on * 1.1 * Math.exp(-(ex * ex + ey * ey) * REACH));
      }
    }
    // in steps nobody sees: each one is a picture painted again. In full light there is nothing to paint
    const b = Math.round(n.b * lamp * 32) / 32;
    if (b !== s.last.b) {
      s.el.classList.toggle("dim", b !== 1);
      st.setProperty("--b", String((s.last.b = b)));
    }
    const up = Math.round(n.lift + Math.abs(n.r));
    if (up !== s.last.on) {
      s.last.on = up;
      st.setProperty("--on", clamp(1 - up / 26, 0, 1).toFixed(2));
    }
    return move;
  }
  private draw(W: number, H: number, sharp = this.pace.sharp) {
    const c = this.cam;
    const n = this.now;
    // never finer than the picture itself; softer behind a page, and while the entry's rooms slide past two at a time
    const own = (this.pic!.w * c.sp[0]) / (1.035 * n.K * W);
    const soft = this.still || (this.side !== null && this.side !== 0);
    const fine = Math.min(soft ? 1 : FINE, devicePixelRatio || 1, Math.max(0.75, own)) * sharp;
    const [hz, fu, fv] = LIFE[this.world][this.size];
    this.gl!.draw(Math.max(1, Math.round(W * fine)), Math.max(1, Math.round(H * fine)), {
      P: [c.sp[0] / 1.035, c.sp[1] / 1.035],
      C: c.C,
      S: c.S,
      M: c.M,
      K: n.K,
      L: n.L,
      T: this.clock,
      W: WORLD_IDS.indexOf(this.world),
      G: [this.calm ? -1 : n.g, 0, hz],
      F: [fu, fv],
      H: [this.hand.x, this.hand.y, this.hand.on],
    });
    if (this.root.dataset.on !== "1") this.root.dataset.on = "1";
  }

  /** what stands under a point of the screen */
  hit(x: number, y: number): Sprite | undefined {
    const dy = this.now.f;
    return this.sprites
      .filter((s) => !s.gone && s.o > 0.5 && Number(s.el.style.opacity) > 0.4)
      .sort((a, b) => (b.last.z ?? 0) - (a.last.z ?? 0))
      .find((s) => {
        const w = s.m[0] * s.ppu;
        const h = s.m[1] * s.ppu;
        const l = s.X - w * s.m[2];
        const t = s.Y - h * s.m[3] + dy;
        return x > l - 6 && x < l + w + 6 && y > t && y < t + h;
      });
  }
  tap(s: Sprite) {
    this.scene?.tap?.(s.item);
  }
  get tappable() {
    return !!this.scene?.tap;
  }
  destroy() {
    cancelAnimationFrame(this.raf);
    this.off.forEach((f) => f());
    this.sprites.forEach((s) => s.el.remove());
    this.sprites = [];
  }
}
