import { ingredientById } from "@/core/data/ingredients";
import { BOTTLE, glassUrl } from "@/lib/stage/assets";
import type { Sprite, Stage } from "@/lib/stage/engine";
import { glassData, LiveGlass } from "@/lib/stage/liveGlass";
import { analyse } from "@/core/balance";
import type { Glass, Ice, Method, Part } from "@/core/types";

export interface Mix {
  glass: Glass;
  ice: Ice;
  garnish: string;
  color: string;
  opaque: boolean;
  fizz: boolean;
  foam: boolean;
  vol: number;
  bands?: [string, number][] | null;
}
const FIZZ = new Set(["soda", "tonic", "ginger-beer", "ginger-ale", "cola", "lemonade", "pink-tonic", "kombucha", "kvass", "champagne", "prosecco", "sparkling-rose", "zero-sparkling"]);
const FOAM = new Set(["egg-white", "aquafaba"]);
/** how these parts look in this glass */
export function mixOf({ glass, ice, garnish, parts, method, ml }: { glass: Glass; ice: Ice; garnish: string; parts: Part[]; method: Method; ml: number }): Mix {
  const a = analyse(parts, method);
  return {
    glass,
    ice,
    garnish,
    color: parts.length ? a.color : "#f4f0e6",
    opaque: a.opaque,
    fizz: parts.some((p) => FIZZ.has(p.id)),
    foam: parts.some((p) => FOAM.has(p.id)),
    vol: ml,
    bands: method === "layer" ? parts.filter((p) => p.ml > 3).map((p) => [ingredientById(p.id)?.color ?? "#ffffff", p.ml]) : null,
  };
}
/** a garnish that floats lies on the drink; the others hang on the rim */
export const FLOATS = new Set(["cherry", "coffee-beans", "rose-petal", "cherry-blossom", "star-anise", "sumac", "nutmeg", "pistachio", "pomegranate", "lingonberry"]);
const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

/** The glass someone is filling: the Atelier's, and Guided Making's mixing glass. It lives in the stage's `glass` sprite. */
export class Bench {
  readonly live: LiveGlass;
  private orn = document.createElement("img");
  private svg: SVGSVGElement;
  private line: SVGPathElement;
  private mix: Mix | null = null;
  private busy = 0;
  private gone = false;

  constructor(private stage: Stage) {
    this.live = new LiveGlass(document.createElement("canvas"), stage.calm);
    this.orn.className = "orn";
    this.orn.alt = "";
    this.orn.hidden = true;
    this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.svg.setAttribute("class", "stream");
    this.line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    this.svg.append(this.line);
    stage.bar.append(this.svg);
    stage.ticks.add(this.tick);
  }
  private get sprite() {
    return this.stage.find("glass");
  }
  private tick = (dt: number, t: number) => {
    const s = this.sprite;
    // the scene was shown again: the canvas goes into the new sprite
    if (s && this.live.cv.parentElement !== s.el) {
      s.el.append(this.live.cv, this.orn);
      if (this.live.m) s.el.style.setProperty("--f", (this.live.m.f / 0.38).toFixed(3));
    }
    this.live.tick(dt, t);
  };

  async set(m: Mix) {
    const was = this.mix;
    this.mix = m;
    const L = this.live;
    if (!was || was.glass !== m.glass) await L.vessel(m.glass);
    if (this.gone || this.mix !== m) return;
    if (!was || was.ice !== m.ice) void L.setIce(m.ice).then(() => was && L.nudge(0.4));
    L.liquid(m.color, m.opaque);
    L.fizz = m.fizz ? 1 : 0;
    L.foam = m.foam ? 1 : 0;
    L.bands = m.bands ?? null;
    if (!this.busy) L.vol = m.vol;
    L.touch();
    this.stage.wake();
    setTimeout(() => void this.dress(), was ? 280 : 40);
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

  private stream(b: Sprite | null, side = 1, thin = false) {
    const g = this.sprite;
    this.svg.classList.toggle("on", !!b && !!g);
    if (!b || !g || !this.live.m) return;
    const a = (b.now.r * Math.PI) / 180;
    const h = b.m[1] * (b.m[3] - b.m[4]) * b.ppu;
    const x = b.X + Math.sin(a) * h;
    const y = b.Y - b.now.lift - Math.cos(a) * h;
    const p = this.live.m.p;
    const r = p[Math.min(40, Math.round(this.live.lv * 40))];
    const X = g.X + side * r[1] * 2 * g.ppu * 0.22;
    const Y = g.Y + (r[0] - g.m[3]) * g.m[1] * g.ppu;
    this.line.setAttribute("d", `M${x} ${y}Q${X + (x - X) * 0.25} ${y + 4} ${X} ${y + Math.max(24, (Y - y) * 0.35)}L${X} ${Y}`);
    this.line.style.stroke = ingredientById(b.item.id)?.color ?? "#fff";
    this.line.style.strokeWidth = thin ? "2.2" : "4.2";
    this.line.style.strokeDasharray = thin ? "5 15" : "none";
  }

  /**
   * The bottle standing at `key` rises, tips over the glass and pours: `ml`, or for as long as `held` says. `step` hears
   * every drop. Answers with what was poured.
   */
  async pour(key: string, ml: number, step?: (ml: number) => void, held?: () => boolean): Promise<number> {
    const st = this.stage;
    this.busy++;
    let b = st.find(key);
    for (let i = 0; i < 12 && !b; i++) {
      await wait(40);
      b = st.find(key);
    }
    const g = this.sprite;
    const V = this.live.m;
    if (!b || !g || !V || this.gone) {
      this.busy--;
      if (this.mix && !this.busy) this.live.vol = this.mix.vol;
      return 0;
    }
    b.held = true;
    const mb = BOTTLE[b.item.id];
    const side = b.x < g.x || b.x === g.x ? -1 : 1;
    const len = mb[1] * (mb[3] - mb[4]) * b.s;
    // the cap comes off
    const pics = [...b.el.querySelectorAll("img")];
    Object.assign(b, { x: side * (len * 0.9 + 0.1), y: -0.05, z: 104, b: 1 });
    st.wake();
    await wait(st.calm ? 0 : 300);
    pics.forEach((i) => (i.style.clipPath = `inset(${mb[4] * 100}% 0 0)`));
    Object.assign(b, { r: -side * 78, x: side * (len * 0.97 + 0.02), lift: (V.H + 0.12 - len * 0.12) * g.ppu });
    await wait(st.calm ? 0 : 520);
    const thin = !held && ml > 0 && ml <= 4;
    const rate = thin ? 3 : held ? 34 : Math.max(34, ml / 1.1);
    let got = 0;
    if (ml > 0 && !this.gone)
      await new Promise<void>((ok) => {
        let t0 = performance.now();
        const f = (t: number) => {
          const dt = Math.min(0.05, (t - t0) / 1000);
          t0 = t;
          const add = Math.min(st.calm && !held ? ml : dt * rate, (held ? 400 : ml) - got);
          got += add;
          this.live.vol += add;
          step?.(add);
          this.live.nudge((Math.random() - 0.5) * 0.05);
          st.wake();
          this.stream(b!, side, thin);
          const full = this.live.vol >= this.live.room;
          if (this.gone || (held ? !held() || full : got >= ml - 0.001)) {
            this.stream(null);
            ok();
          } else requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      });
    Object.assign(b, { r: 0, lift: 0 });
    this.live.nudge(-0.25 * side);
    await wait(st.calm ? 0 : 280);
    pics.forEach((i) => (i.style.clipPath = ""));
    this.busy--;
    if (!b.gone) st.release(b);
    if (this.mix && !this.busy) {
      this.live.vol = this.mix.vol;
      void this.dress();
    }
    return got;
  }
  /** the glass itself is shaken or stirred */
  async work(kind: "shake" | "stir", ms: number, on: () => boolean = () => true) {
    const g = this.sprite;
    if (!g || this.stage.calm) return void (await wait(ms));
    g.held = true;
    const t0 = performance.now();
    await new Promise<void>((ok) => {
      const f = (t: number) => {
        const e = (t - t0) / 1000;
        if (e * 1000 > ms || !on() || this.gone) return ok();
        if (kind === "shake") {
          g.lift = 26 + Math.sin(e * 21) * 24;
          g.r = Math.sin(e * 21 + 1) * 7;
          this.live.nudge(Math.sin(e * 21) * 0.5);
        } else {
          this.live.nudge(Math.cos(e * 7.5) * 0.16);
          g.x = Math.sin(e * 7.5) * 0.012;
        }
        this.stage.wake();
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    });
    this.stage.release(g);
  }
  destroy() {
    this.gone = true;
    this.stage.ticks.delete(this.tick);
    this.svg.remove();
    this.live.cv.remove();
    this.orn.remove();
    this.live.destroy();
  }
}
