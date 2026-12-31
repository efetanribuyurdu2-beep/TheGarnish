import { BEERS, FIZZY } from "@/core/layers";
import { ingredientById } from "@/core/data/ingredients";
import { BOTTLE, glassUrl } from "@/lib/stage/assets";
import { UNIT, type Sprite, type Stage } from "@/lib/stage/engine";
import { glassData, LiveGlass } from "@/lib/stage/liveGlass";
import { analyse } from "@/core/balance";
import type { Ice, Method, Part } from "@/core/types";

export interface Mix {
  /** a glass of the site, or a tool of Guided Making (art/3b/tools.py): `mixing`, `jug`, `tin-<world>` */
  glass: string;
  ice: Ice;
  /** how many pieces of ice (left out: as many as a drink has) */
  n?: number;
  garnish: string;
  color: string;
  opaque: boolean;
  fizz: boolean;
  foam: boolean;
  vol: number;
  bands?: [string, number][] | null;
}
const FOAM = new Set(["egg-white", "aquafaba"]);
/** how these parts look in this glass */
export function mixOf({ glass, ice, garnish, parts, method, ml }: { glass: string; ice: Ice; garnish: string; parts: Part[]; method: Method; ml: number }): Mix {
  const a = analyse(parts, method);
  return {
    glass,
    ice,
    garnish,
    color: parts.length ? a.color : "#f4f0e6",
    opaque: a.opaque,
    fizz: parts.some((p) => FIZZY.has(p.id)),
    foam: parts.some((p) => FOAM.has(p.id) || (BEERS.has(p.id) && p.ml >= 60 && ice === "none")),
    vol: ml,
    bands: method === "layer" ? parts.filter((p) => p.ml > 3).map((p) => [ingredientById(p.id)?.color ?? "#ffffff", p.ml]) : null,
  };
}
/** a garnish that floats lies on the drink; the others hang on the rim */
export const FLOATS = new Set(["cherry", "coffee-beans", "rose-petal", "cherry-blossom", "star-anise", "sumac", "nutmeg", "pistachio", "pomegranate", "lingonberry"]);
const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
const RAD = Math.PI / 180;

/** one filling of the jigger (or of the measuring jug): which cup, how full, how much of the drink goes in with it */
export interface Fill {
  vessel: string;
  part: number;
  ml: number;
  /** what the line says beside it */
  label: string;
}
/** what is tipped: where its mouth is when it stands (from the middle of its foot, in its own measure), how far it goes over */
interface Tipped {
  mouth: [number, number];
  turn: [number, number];
  color: string;
  /** the glass whose drink runs out as it pours */
  live?: LiveGlass;
  /** the part of the picture that is its cap */
  cap?: number;
}
interface Cup {
  s: Sprite;
  L: LiveGlass;
}
/** a shut shaker's picture: its mouth under the cap */
const SHAKER: [number, number] = [0.17, 1.74];

/**
 * The glass someone is filling: the Atelier's, and Guided Making's shaker or mixing glass. It lives in the stage's `glass`
 * sprite. What is held in the hand beside it (the jigger, the jug, the mixing glass once the drink is strained) lives in
 * the `hand` sprite.
 */
export class Bench {
  readonly live: LiveGlass;
  private hand: LiveGlass | null = null;
  private orn = document.createElement("img");
  private spoon = document.createElement("img");
  private note = document.createElement("span");
  private svg: SVGSVGElement;
  private line: SVGPathElement;
  private shine: SVGPathElement;
  private mix: Mix | null = null;
  private iced = "";
  private busy = 0;
  private gone = false;
  /** the scene's turn: a pour that belongs to an older step stops */
  private turn = 0;

  constructor(private stage: Stage) {
    this.live = new LiveGlass(document.createElement("canvas"), stage.calm);
    this.orn.className = "orn";
    this.spoon.className = "spoon";
    for (const i of [this.orn, this.spoon]) {
      i.alt = "";
      i.hidden = true;
    }
    this.note.className = "measured";
    this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.svg.setAttribute("class", "stream");
    this.line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    this.shine = document.createElementNS("http://www.w3.org/2000/svg", "path");
    this.shine.setAttribute("class", "shine");
    this.svg.append(this.line, this.shine);
    stage.bar.append(this.svg, this.note);
    stage.ticks.add(this.tick);
  }
  private get sprite() {
    return this.stage.find("glass");
  }
  private tick = (dt: number, t: number) => {
    // the scene was shown again: the canvases go into the new sprites
    const s = this.sprite;
    if (s?.item.t === "live" && this.live.cv.parentElement !== s.el) this.home(s, this.live, this.spoon, this.live.cv, this.orn);
    const h = this.stage.find("hand");
    if (this.hand && h?.item.t === "live") {
      if (this.hand.cv.parentElement !== h.el) this.home(h, this.hand, this.hand.cv);
      this.hand.lean = h.now.r * RAD;
      this.place(h);
    } else this.note.classList.remove("on");
    this.live.tick(dt, t);
    this.hand?.tick(dt, t);
  };
  private home(s: Sprite, L: LiveGlass, ...what: HTMLElement[]) {
    s.el.append(...what);
    if (!L.m) return;
    s.el.style.setProperty("--f", (L.m.f / 0.38).toFixed(3));
    s.el.classList.add("up");
  }
  /** the line's own words stand at the surface, left of the cup */
  private place(h: Sprite) {
    const m = this.hand?.m;
    if (!m || !this.note.textContent) return;
    const r = m.p[Math.round(this.hand!.lv * 40)];
    const x = h.X - r[1] * h.w * (h.ppu / UNIT) - 5;
    const y = h.Y - h.now.lift + (r[0] - h.m[3]) * h.m[1] * h.ppu;
    this.note.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-100%,-50%)`;
  }

  async set(m: Mix) {
    const first = !this.mix;
    this.mix = m;
    const L = this.live;
    if (L.key !== m.glass) await L.vessel(m.glass);
    if (this.gone || this.mix !== m) return;
    // against what really stands there: a step passed over quickly has asked for ice that never came
    const ice = `${m.glass} ${m.ice} ${m.n ?? ""}`;
    if (this.iced !== ice) {
      this.iced = ice;
      void L.setIce(m.ice, m.n).then(() => first || L.nudge(0.4));
    }
    L.liquid(m.color, m.opaque);
    L.fizz = m.fizz ? 1 : 0;
    L.foam = m.foam ? 1 : 0;
    L.bands = m.bands ?? null;
    if (!this.busy) L.vol = m.vol;
    L.touch();
    this.stage.wake();
    setTimeout(() => void this.dress(), first ? 40 : 280);
  }
  /** what the hand holds, before anything is poured from it */
  async hold(m: Mix | null) {
    if (!m) {
      if (this.hand) this.hand.vol = 0;
      return;
    }
    const L = this.held();
    if (!(await L.vessel(m.glass)) || this.gone) return;
    await L.setIce(m.ice, m.n);
    L.liquid(m.color, m.opaque);
    L.vol = m.vol;
    L.touch();
    this.stage.wake();
  }
  private held() {
    return (this.hand ??= new LiveGlass(document.createElement("canvas"), this.stage.calm));
  }
  /** a new step of the guide: whatever is still pouring stops */
  stop() {
    this.turn++;
    this.note.classList.remove("on");
  }
  /** the garnish in its place */
  private async dress() {
    const m = this.mix;
    const V = this.live.m;
    if (!m || !V) return;
    const g = (await glassData()).g[m.garnish];
    // nothing in the glass yet: the garnish waits for the drink
    this.orn.hidden = !g || !(m.vol > 0);
    const s = this.sprite;
    if (this.orn.hidden || !g || !s) return;
    const url = glassUrl(`g-${m.garnish}`);
    if (!this.orn.src.endsWith(url)) this.orn.src = url;
    const fl = FLOATS.has(m.garnish);
    const w = s.w;
    const U = w / 2;
    const row = V.p[fl ? Math.round(Math.max(0.12, this.live.lv) * 40) : 40];
    const x = V.rim[0] * w + (fl ? 0 : (V.p[40][1] * 2 - 0.44) * U);
    const y = row[0] * s.h;
    this.orn.style.cssText = `width:${w}px;left:${x - g.o[0] * w}px;top:${y - g.o[1] * 1.74 * U}px`;
  }

  /** the thread from the mouth of what is tipped to the surface of what is filled */
  private stream(b: Sprite | null, of?: Tipped, to?: Cup, side = 1, thin = false) {
    const m = to?.L.m;
    this.svg.classList.toggle("on", !!b && !!m);
    if (!b || !of || !to || !m) return;
    const g = to.s;
    const a = b.now.r * RAD;
    const [r, h] = of.mouth;
    const q = Math.sign(a) * r;
    const x = b.X + (q * Math.cos(a) + h * Math.sin(a)) * b.ppu;
    const y = b.Y - b.now.lift + (q * Math.sin(a) - h * Math.cos(a)) * b.ppu;
    const row = m.p[Math.min(40, Math.round((m.clear ? to.L.lv : 0.94) * 40))];
    const X = g.X + side * row[1] * 2 * g.ppu * 0.22;
    const Y = Math.max(y + 6, g.Y - g.now.lift + (row[0] - g.m[3]) * g.m[1] * g.ppu);
    const P1 = [X + (x - X) * 0.25, y + 4];
    const P2 = [X, y + Math.max(24, (Y - y) * 0.35)];
    this.svg.classList.toggle("drops", thin);
    this.line.style.color = of.color;
    if (thin) {
      this.line.setAttribute("d", `M${x} ${y}Q${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}L${X} ${Y}`);
      return;
    }
    // a ribbon: wide where it leaves the lip, drawn thin by its fall, with a trembling edge and light down one side
    const t = this.stage.calm ? 0 : performance.now() / 1000;
    const L: string[] = [];
    const R: string[] = [];
    const S: string[] = [];
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const bend = i <= 8;
      const u = bend ? i / 8 : 1;
      const px = (1 - u) ** 2 * x + 2 * u * (1 - u) * P1[0] + u * u * P2[0];
      const py = bend ? (1 - u) ** 2 * y + 2 * u * (1 - u) * P1[1] + u * u * P2[1] : P2[1] + ((Y - P2[1]) * (i - 8)) / (n - 8);
      // across the thread: down the lip it runs sideways, then it falls
      const dx = bend ? 2 * (1 - u) * (P1[0] - x) + 2 * u * (P2[0] - P1[0]) : 0;
      const dy = bend ? 2 * (1 - u) * (P1[1] - y) + 2 * u * (P2[1] - P1[1]) : 1;
      const l = Math.hypot(dx, dy) || 1;
      const w = 1.5 + 2.1 * Math.exp(-i / 3.4) + 0.28 * Math.sin(i * 1.7 - t * 31) + (i === n ? 0.7 : 0);
      const at = (k: number) => `${(px - (dy / l) * k).toFixed(1)} ${(py + (dx / l) * k).toFixed(1)}`;
      L.push(at(w));
      R.unshift(at(-w));
      S.push(at(w * 0.42));
    }
    this.line.setAttribute("d", `M${L.join("L")}L${R.join("L")}Z`);
    this.shine.setAttribute("d", `M${S.join("L")}`);
  }
  private async sprites(...keys: string[]): Promise<Sprite[] | null> {
    for (let i = 0; i < 14 && !this.gone; i++) {
      const all = keys.map((k) => this.stage.find(k));
      if (all.every(Boolean)) return all as Sprite[];
      await wait(40);
    }
    return null;
  }

  /**
   * `b` rises, tips over the cup and pours `vol` into it, or for as long as `held` says; `step` hears every drop. Answers
   * with what was poured. It goes back to its place after.
   */
  private async run(b: Sprite, of: Tipped, to: Cup, vol: number, o: { step?: (ml: number) => void; held?: () => boolean; thin?: boolean; time?: number; turn?: number }): Promise<number> {
    const st = this.stage;
    const my = o.turn ?? this.turn;
    const g = to.s;
    const off = () => this.gone || my !== this.turn || b.gone || g.gone;
    if (off()) return 0;
    const V = to.L.m!;
    const side = b.x < g.x || b.x === g.x ? -1 : 1;
    const [r, h] = of.mouth;
    // its mouth over the cup, whatever the angle
    const over = (turn: number) => {
      const a = turn * RAD;
      const px = g.ppu / Math.max(0.01, g.now.s);
      Object.assign(b, {
        r: -side * turn,
        x: g.x + side * ((r * Math.cos(a) + h * Math.sin(a)) * b.s + 0.03),
        lift: (V.H + 0.1) * g.ppu - (h * Math.cos(a) - r * Math.sin(a)) * b.s * px,
      });
    };
    b.held = true;
    const pics = of.cap === undefined ? [] : [...b.el.querySelectorAll("img")];
    // first aside, upright; the cap comes off; then over
    Object.assign(b, { x: g.x + side * (h * b.s * 0.9 + 0.1), y: g.y - 0.05, z: 104, b: 1 });
    st.wake();
    await wait(st.calm ? 0 : of.cap === undefined ? 90 : 300);
    if (!off()) {
      pics.forEach((i) => (i.style.clipPath = `inset(${of.cap! * 100}% 0 0)`));
      over(of.turn[0]);
      await wait(st.calm ? 0 : 520);
    }
    let got = 0;
    const full = of.live?.vol ?? 0;
    const rate = o.thin ? 3 : o.held ? 34 : Math.max(34, vol / (o.time ?? 1.1));
    if (vol > 0 && !off())
      await new Promise<void>((ok) => {
        let t0 = performance.now();
        const f = (t: number) => {
          const dt = Math.min(0.05, (t - t0) / 1000);
          t0 = t;
          const add = Math.min(st.calm && !o.held ? vol : dt * rate, (o.held ? 400 : vol) - got);
          got += add;
          to.L.vol += add;
          o.step?.(add);
          to.L.nudge((Math.random() - 0.5) * 0.05);
          if (of.live) of.live.vol = full * (1 - got / vol);
          if (of.turn[1] !== of.turn[0]) over(of.turn[0] + (of.turn[1] - of.turn[0]) * Math.min(1, got / vol));
          st.wake();
          this.stream(b, of, to, side, o.thin);
          if (off() || (o.held ? !o.held() || to.L.vol >= to.L.room : got >= vol - 0.001)) {
            this.stream(null);
            ok();
          } else requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      });
    if (!b.gone) Object.assign(b, { r: 0, lift: 0 });
    to.L.nudge(-0.25 * side);
    await wait(st.calm ? 0 : 280);
    pics.forEach((i) => (i.style.clipPath = ""));
    if (!b.gone) st.release(b);
    return got;
  }
  private bottle(b: Sprite): Tipped {
    const m = BOTTLE[b.item.id];
    return { mouth: [0, m[1] * (m[3] - m[4])], turn: [78, 78], color: ingredientById(b.item.id)?.color ?? "#fff", cap: m[4] };
  }
  /** nothing pours any more: the glass holds what the page says */
  private settle() {
    if (--this.busy || !this.mix) return;
    this.live.vol = this.mix.vol;
    void this.dress();
  }

  /** The bottle standing at `key` pours straight into the glass. */
  async pour(key: string, ml: number, step?: (ml: number) => void, held?: () => boolean): Promise<number> {
    this.busy++;
    const turn = this.turn; // left before its bottle was found: nothing pours
    const s = await this.sprites(key, "glass");
    const got = s && this.live.m ? await this.run(s[0], this.bottle(s[0]), { s: s[1], L: this.live }, ml, { turn, step, held, thin: !held && ml > 0 && ml <= 4 }) : 0;
    this.settle();
    return got;
  }
  /** Measured: the bottle fills the jigger to its line, the jigger is emptied into the glass, and stands there full again to be read. */
  async measure(key: string, fills: Fill[], step?: (ml: number) => void): Promise<boolean> {
    const my = ++this.turn;
    const L = this.held();
    this.busy++;
    L.vol = 0;
    this.note.classList.remove("on");
    await L.setIce("none");
    const s = await this.sprites(key, "hand", "glass");
    const ok = () => !this.gone && my === this.turn;
    const color = ingredientById(s?.[0].item.id ?? "")?.color ?? "#ffffff";
    if (s && this.live.m)
      for (const f of fills) {
        if (!ok() || !(await L.vessel(f.vessel)) || !L.m) break;
        s[1].el.style.setProperty("--f", (L.m.f / 0.38).toFixed(3));
        L.liquid(color, false);
        const vol = L.m.p[39][3] * 0.95 * f.part;
        await this.run(s[0], this.bottle(s[0]), { s: s[1], L }, vol, { time: 0.9 });
        if (!ok()) break;
        L.vol = vol;
        this.note.textContent = f.label;
        this.note.classList.add("on");
        await wait(this.stage.calm ? 0 : 620);
        if (!ok()) break;
        this.note.classList.remove("on");
        await this.run(s[1], { mouth: [L.m.p[40][1] * 2, L.m.H], turn: [58, 104], color, live: L }, { s: s[2], L: this.live }, f.ml, { step, time: 0.8 });
        if (!ok()) break;
        L.vol = vol;
        this.note.classList.add("on");
        if (f !== fills[fills.length - 1]) await wait(this.stage.calm ? 0 : 700);
      }
    this.settle();
    return ok();
  }
  /** The shaker (its picture) or the mixing glass in the hand is strained into the glass. */
  async strain(ml: number, color: string, step?: (ml: number) => void): Promise<boolean> {
    const my = ++this.turn;
    this.busy++;
    this.live.vol = 0;
    const s = await this.sprites("hand", "glass");
    if (s && this.live.m) {
      const [h, g] = s;
      const L = h.item.t === "live" ? this.hand : null;
      const of: Tipped = L?.m ? { mouth: [L.m.p[40][1] * 2, L.m.H], turn: [52, 84], color, live: L } : { mouth: SHAKER, turn: [84, 112], color, cap: h.m[3] - SHAKER[1] / h.m[1] };
      await this.run(h, of, { s: g, L: this.live }, ml, { step, time: 1.9 });
    }
    this.settle();
    return !this.gone && my === this.turn;
  }

  /** the bar spoon stands in the glass */
  spooned(on: boolean) {
    const V = this.live.m;
    this.spoon.hidden = !on || !V || !V.clear || this.stage.calm;
    if (this.spoon.hidden) return;
    if (!this.spoon.src) this.spoon.src = glassUrl("spoon");
    this.stirred(0);
  }
  /** where it is on its round */
  private stirred(a: number) {
    const V = this.live.m;
    const s = this.sprite;
    if (!V || !s) return;
    const R = V.p[Math.round(V.lv * 18)][1] * s.w * 0.62;
    const x = V.rim[0] * s.w + Math.cos(a) * R;
    const y = V.p[0][0] * s.h - 5 + Math.sin(a) * R * 0.24;
    const top = V.rim[0] * s.w + V.p[40][1] * s.w * (0.5 + 0.3 * Math.cos(a));
    const tilt = Math.atan2(top - x, V.H * UNIT);
    this.spoon.style.transform = `translate(${(x - 28.8).toFixed(1)}px,${(y - 583).toFixed(1)}px) rotate(${tilt.toFixed(4)}rad)`;
  }
  /** the shaker is shaken, the drink stirred, the blender runs */
  async work(kind: "shake" | "stir" | "swizzle" | "blend", ms: number, on: () => boolean = () => true) {
    const g = (kind === "shake" && this.stage.find("hand")) || this.sprite;
    if (!g || this.stage.calm) return void (await wait(ms));
    g.held = true;
    const L = this.live;
    const t0 = performance.now();
    await new Promise<void>((ok) => {
      const f = (t: number) => {
        const e = (t - t0) / 1000;
        if (e * 1000 > ms || !on() || this.gone || g.gone) return ok();
        const k = Math.min(1, e * 3);
        if (kind === "shake") {
          // held aslant over the shoulder, hard
          const w = Math.sin(e * 23);
          g.lift = k * g.ppu * (0.42 + w * 0.2);
          g.r = k * (-27 + w * 8);
          g.x = g.item.x! + k * (0.2 + w * 0.07);
          L.nudge(w * 0.5);
        } else if (kind === "blend") {
          L.nudge((Math.random() - 0.5) * 0.9);
          L.spin = 14;
          g.x = (g.item.x ?? 0) + Math.sin(e * 90) * 0.004;
        } else {
          const w = kind === "swizzle" ? 13 : 6.4;
          L.nudge(Math.cos(e * w) * 0.1);
          L.spin = w * k;
          this.stirred(e * w);
        }
        this.stage.wake();
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    });
    L.spin = 0;
    if (!g.gone) this.stage.release(g);
  }
  destroy() {
    this.gone = true;
    this.stage.ticks.delete(this.tick);
    for (const e of [this.svg, this.note, this.live.cv, this.orn, this.spoon]) e.remove();
    this.hand?.cv.remove();
    this.hand?.destroy();
    this.live.destroy();
  }
}
