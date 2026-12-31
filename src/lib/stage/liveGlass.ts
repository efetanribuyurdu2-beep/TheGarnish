import { glassUrl, loadPic } from "@/lib/stage/assets";
import { GLASS_FS } from "@/lib/stage/glassShader";
import { garnishPlace } from "@/lib/stage/garnishPlace";
import { ICE_MID, icePlaces } from "@/lib/stage/icePlaces";
import { outline } from "@/lib/stage/outline";
import type { Glass, Ice } from "@/core/types";

/** a vessel's measures (src/data/glass3d.json, from the model): its profile, how high it is filled, its rim */
export interface Vessel {
  p: number[][];
  lv: number;
  R: number;
  H: number;
  rim: [number, number];
  clear: boolean;
  f: number;
}
interface GlassData {
  v: Record<string, Vessel>;
  g: Record<string, { o: [number, number] }>;
  foot: [number, number];
}
export type IceKind = Exclude<Ice, "none">;

let data: Promise<GlassData> | null = null;
export const glassData = () => (data ??= import("@/data/glass3d.json").then((m) => m.default as unknown as GlassData));

const W = 640;
const H = 928;
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
/** ml the ice takes in a glass filled as its recipe says */
const ICE_PUSH: Record<IceKind, (n: number) => number> = { cube: (n) => 40 * n, sphere: () => 78, collins: (n) => 62 * n, crushed: () => 95 };
const ICE_N: Record<IceKind, number> = { cube: 3, sphere: 1, collins: 2, crushed: 1 };

/** A glass that can be filled: it stands on the bar as a sprite and is drawn only while something in it moves. */
export class LiveGlass {
  ok = false;
  m: Vessel | null = null;
  /** ml in the glass */
  vol = 0;
  /** 0–1 up the profile, as shown now */
  lv = 0;
  foam = 0;
  fizz = 0;
  bands: [string, number][] | null = null;
  /** how far it is tipped (radians, to the right): the drink stays level while the glass turns */
  lean = 0;
  /** a spoon turns the ice (radians a second) */
  spin = 0;
  private turned = 0;
  private leant = 0;
  private g: WebGL2RenderingContext | null;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private tx: WebGLTexture[] = [];
  private iceCv = document.createElement("canvas");
  private ix: CanvasRenderingContext2D;
  private show = 0;
  private col = [0.96, 0.95, 0.92];
  private to = [0.96, 0.95, 0.92];
  private op = 0;
  private opTo = 0;
  private kind: Ice = "none";
  private iceN = 0;
  private iceI: HTMLImageElement | null = null;
  private fall = 0;
  private sx = 0;
  private vx = 0;
  private sy = 0;
  /** the vessel it is, or is about to be */
  key = "";
  private iceTurn = 0;
  private dirty = true;
  private whole = { foot: 0, w: [] as number[] };
  private filledAt = -1;

  constructor(
    readonly cv: HTMLCanvasElement,
    private calm: boolean,
  ) {
    cv.width = W;
    cv.height = H;
    this.iceCv.width = W;
    this.iceCv.height = H;
    this.ix = this.iceCv.getContext("2d")!;
    const g = (this.g = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }));
    if (!g) return;
    const p = g.createProgram()!;
    const sh = (t: number, s: string) => {
      const o = g.createShader(t)!;
      g.shaderSource(o, s);
      g.compileShader(o);
      g.attachShader(p, o);
    };
    sh(g.VERTEX_SHADER, "#version 300 es\nin vec2 a;out vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}");
    sh(g.FRAGMENT_SHADER, GLASS_FS);
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return;
    g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(p, "a");
    g.enableVertexAttribArray(a);
    g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    for (const k of ["V", "A", "B", "I", "P", "L", "T", "O", "N", "S", "C", "E", "Q", "X", "K", "G", "D"]) this.u[k] = g.getUniformLocation(p, k);
    this.tx = [0, 1, 2].map((i) => {
      const t = g.createTexture()!;
      g.activeTexture(g.TEXTURE0 + i);
      g.bindTexture(g.TEXTURE_2D, t);
      for (const [x, y] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, x, y);
      return t;
    });
    g.uniform1i(this.u.A!, 0);
    g.uniform1i(this.u.B!, 1);
    g.uniform1i(this.u.I!, 2);
    this.ok = true;
  }

  /** `tin-jazz`: the shape "tin" in Jazz's own metal */
  async vessel(k: Glass | string): Promise<boolean> {
    this.key = k;
    const d = await glassData();
    const m = d.v[k] ?? d.v[k.split("-")[0]];
    if (!m || !this.g) return false;
    let a: HTMLImageElement, b: HTMLImageElement;
    try {
      [a, b] = await Promise.all([loadPic(glassUrl(`${k}-shell`)), loadPic(glassUrl(m.clear ? `${k}-fill` : `${k}-shell`))]);
    } catch {
      return false;
    }
    if (this.key !== k) return false;
    this.m = m;
    this.whole = outline(m.p, 40);
    this.filledAt = -1;
    this.cv.parentElement?.style.setProperty("--f", (m.f / 0.38).toFixed(3));
    this.cv.parentElement?.classList.add("up");
    const g = this.g;
    [a, b].forEach((img, n) => this.upload(n, img));
    const f = new Float32Array(164);
    m.p.forEach((r, i) => f.set(r, i * 4));
    g.uniform4fv(this.u.P!, f);
    this.dirty = true;
    return true;
  }
  private upload(n: number, src: TexImageSource) {
    const g = this.g!;
    g.activeTexture(g.TEXTURE0 + n);
    g.bindTexture(g.TEXTURE_2D, this.tx[n]);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
  }
  /** where the garnish lies over it once what is in it stands still (garnishPlace.ts, in this picture's pixels) */
  dress(id: string, o: number[]) {
    return garnishPlace(id, o, this.m!, this.kind, this.iceN, this.level(this.vol), W, H);
  }
  /** how many ml it holds under the lip, ice inside */
  get room() {
    return this.m ? this.m.p[39][3] - this.solid() - 2 : 0;
  }
  /** ml of liquid → how high it stands (ice pushes it up) */
  private level(ml: number) {
    const p = this.m!.p;
    if (ml <= 0) return 0;
    // a cup you cannot see into: the drink shows only through its mouth, so it stands just under the rim
    if (!this.m!.clear) return this.m!.lv + 0.035 - 0.05 * Math.max(0, 1 - ml / Math.min(120, p[39][3] * 0.6));
    const want = Math.min(ml + this.push(ml), p[39][3]);
    for (let i = 1; i < 41; i++) if (p[i][3] >= want) return (i - 1 + (want - p[i - 1][3]) / Math.max(1, p[i][3] - p[i - 1][3])) / 40;
    return 0.975;
  }
  private solid() {
    if (!this.iceN || !this.m || this.kind === "none") return 0;
    return ICE_PUSH[this.kind](this.iceN) * Math.min(1, this.m.p[Math.round(this.m.lv * 40)][3] / 300);
  }
  private push(ml: number) {
    const s = this.solid();
    // a glass packed with crushed ice: the drink only has the gaps, half of it, until it nears the lip
    if (s && this.kind === "crushed" && this.iceN === 1) return Math.min(ml, Math.max(s, this.m!.p[39][3] * 0.9 - ml));
    return s * Math.min(1, this.vol / 60);
  }
  async setIce(kind: Ice, n?: number) {
    const my = ++this.iceTurn;
    this.kind = kind;
    this.iceN = 0;
    this.iceI = null;
    if (kind !== "none") {
      try {
        const i = await loadPic(glassUrl(`i-${kind}`));
        if (my !== this.iceTurn) return;
        this.iceI = i;
        this.iceN = n ?? ICE_N[kind];
        this.fall = 1;
      } catch {
        /* no picture: a glass without ice */
      }
    }
    this.dirty = true;
  }
  liquid(hex: string, opaque: boolean) {
    this.to = rgb(hex);
    this.opTo = opaque ? 1 : 0;
    if (this.show < 1) {
      this.col = this.to.slice();
      this.op = this.opTo;
    }
    this.dirty = true;
  }
  /** a push on the surface */
  nudge(v: number) {
    this.vx += v;
    this.sy = Math.min(1.6, this.sy + Math.abs(v) * 0.25);
    this.dirty = true;
  }
  touch() {
    this.dirty = true;
  }

  private drawIce(lv: number) {
    const c = this.ix;
    const p = this.m!.p;
    c.clearRect(0, 0, W, H);
    if (!this.iceN || !this.iceI) return;
    const drop = this.fall * this.fall * 240;
    // stirred ice goes round: the piece in front is a little larger and drawn last
    const places = icePlaces(this.kind, this.iceN, p, lv, W, H, this.m!.clear).map((i, n) => {
      const a = this.turned + (n >> 1) * 0.9 * Math.sin(this.turned);
      const z = Math.sin(a) * (i.x < W / 2 ? 1 : -1);
      return this.turned ? { ...i, x: W / 2 + (i.x - W / 2) * Math.cos(a), s: i.s * (1 + z * 0.07), r: i.r + a * 0.25, z } : { ...i, z: 0 };
    });
    if (this.turned) places.sort((a, b) => a.z - b.z);
    for (const i of places) {
      const w = 320 * i.s;
      const h = 358 * i.s;
      c.save();
      c.translate(i.x + (i.sway ? this.sx * 4 : 0), i.y - drop);
      c.rotate(i.r + this.sx * i.sway - this.lean * 0.6);
      c.drawImage(this.iceI, -w / 2, -h * ICE_MID, w, h);
      c.restore();
    }
  }

  /** true while the drink moves; bubbles alone ask for no hurry */
  tick(dt: number, t: number): boolean {
    if (!this.ok || !this.m) return false;
    const d = this.vol - this.show;
    this.show += this.calm ? d : d * (1 - Math.exp(-dt * 9));
    if (Math.abs(d) < 0.15) this.show = this.vol;
    // the surface is a spring
    this.vx += (-46 * this.sx - 3.4 * this.vx) * dt;
    this.sx += this.vx * dt;
    this.sy *= Math.exp(-dt * 2.6);
    this.fall = this.calm ? 0 : Math.max(0, this.fall - dt * 3.2);
    const k = this.calm ? 1 : 1 - Math.exp(-dt * 5);
    // the ice goes round with the spoon and settles where it stood
    if (this.spin) this.turned += this.spin * dt;
    else if (this.turned) {
      const rest = Math.round(this.turned / (2 * Math.PI)) * 2 * Math.PI;
      this.turned += (rest - this.turned) * k;
      if (Math.abs(rest - this.turned) < 0.01) this.turned = 0;
    }
    const tipped = Math.abs(this.lean - this.leant) > 0.002;
    this.leant = this.lean;
    let cd = 0;
    this.col = this.col.map((v, i) => {
      cd += Math.abs(this.to[i] - v);
      return v + (this.to[i] - v) * k;
    });
    this.op += (this.opTo - this.op) * k;
    const moving = Math.abs(d) > 0.15 || Math.abs(this.sx) + Math.abs(this.vx) > 0.004 || this.sy > 0.02 || tipped || !!this.turned || !!this.spin || cd > 0.01 || this.fall > 0;
    if (!moving && !this.dirty && (!this.fizz || this.calm)) return false;
    this.dirty = false;
    const g = this.g!;
    const u = this.u;
    const lv = (this.lv = this.level(this.show));
    if (this.filledAt !== lv) {
      const full = outline(this.m.p, Math.max(0.02, lv) * 40);
      this.filledAt = lv;
      g.uniform2fv(u.G!, full.w.flatMap((w, i) => [w, this.whole.w[i]]));
      g.uniform2f(u.D!, full.foot, this.whole.foot);
    }
    this.drawIce(lv);
    this.upload(2, this.iceCv);
    const cs: number[] = [];
    const es: number[] = [];
    const B = this.bands;
    if (B?.length) {
      // layers: at most four colours, each with the height it ends at
      let s = 0;
      for (let i = 0; i < 4; i++) {
        cs.push(...rgb(B[Math.min(i, B.length - 1)][0]));
        s += B[i]?.[1] ?? 0;
        es.push(i < B.length - 1 ? this.level(s) : 9);
      }
    } else
      for (let i = 0; i < 4; i++) {
        cs.push(...this.col);
        es.push(9);
      }
    g.uniform3fv(u.C!, cs);
    g.uniform1fv(u.E!, es);
    g.uniform1f(u.L!, lv);
    g.uniform1f(u.T!, this.calm ? 1 : t % 500);
    g.uniform1f(u.O!, B?.length ? 0.55 : this.op);
    g.uniform1f(u.N!, this.fizz);
    const tan = Math.tan(Math.max(-1.15, Math.min(1.15, this.lean)));
    g.uniform2f(u.S!, this.sx - (tan * (W / H) * this.m.p[Math.round(lv * 40)][1]) / 0.02, this.sy);
    g.uniform1f(u.Q!, this.foam);
    g.uniform1f(u.X!, 1.08);
    g.uniform1f(u.K!, this.m.clear ? 0 : 1);
    g.uniform1f(u.V!, this.kind === "crushed" && this.iceN ? 1 : 0);
    g.viewport(0, 0, W, H);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    g.drawArrays(g.TRIANGLES, 0, 3);
    return moving;
  }
  destroy() {
    this.g?.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
