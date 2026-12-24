import { glassUrl, loadPic } from "@/lib/stage/assets";
import { GLASS_FS } from "@/lib/stage/glassShader";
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
/** the picture's width in glass widths × 160: the pictures of ice and garnish are drawn on the same measure */
const UNIT = 320;
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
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
  private key = "";
  private dirty = true;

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
    for (const k of ["A", "B", "I", "P", "L", "T", "O", "N", "S", "C", "E", "Q", "X", "K"]) this.u[k] = g.getUniformLocation(p, k);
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

  async vessel(k: Glass | string): Promise<boolean> {
    this.key = k;
    const d = await glassData();
    const m = d.v[k];
    if (!m || !this.g) return false;
    let a: HTMLImageElement, b: HTMLImageElement;
    try {
      [a, b] = await Promise.all([loadPic(glassUrl(`${k}-shell`)), loadPic(glassUrl(m.clear ? `${k}-fill` : `${k}-shell`))]);
    } catch {
      return false;
    }
    if (this.key !== k) return false;
    this.m = m;
    this.cv.parentElement?.style.setProperty("--f", (m.f / 0.38).toFixed(3));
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
  /** how many ml it holds under the lip, ice inside */
  get room() {
    return this.m ? this.m.p[39][3] - this.push() - 2 : 0;
  }
  /** ml of liquid → how high it stands (ice pushes it up) */
  private level(ml: number) {
    const p = this.m!.p;
    if (ml <= 0) return 0;
    // a cup you cannot see into: the drink shows only through its mouth, so it stands just under the rim
    if (!this.m!.clear) return this.m!.lv + 0.035 - 0.05 * Math.max(0, 1 - ml / Math.min(120, p[39][3] * 0.6));
    const want = Math.min(ml + this.push(), p[39][3]);
    for (let i = 1; i < 41; i++) if (p[i][3] >= want) return (i - 1 + (want - p[i - 1][3]) / Math.max(1, p[i][3] - p[i - 1][3])) / 40;
    return 0.975;
  }
  private push() {
    if (!this.iceN || !this.m || this.kind === "none") return 0;
    return ICE_PUSH[this.kind](this.iceN) * Math.min(1, this.vol / 60) * Math.min(1, this.m.p[Math.round(this.m.lv * 40)][3] / 300);
  }
  async setIce(kind: Ice, n?: number) {
    this.kind = kind;
    this.iceN = 0;
    this.iceI = null;
    if (kind !== "none") {
      try {
        const i = await loadPic(glassUrl(`i-${kind}`));
        if (this.kind !== kind) return;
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
    const at = (t: number) => p[Math.max(0, Math.min(40, Math.round(t * 40)))];
    const bottom = p[1][0] * H;
    const half = Math.max(...p.map((r) => r[1])) * W;
    const wide = (y: number) => {
      let b = p[0];
      for (const r of p) if (r[0] * H >= y) b = r;
      return b[1] * W;
    };
    const top = lv > 0 ? at(lv)[0] * H : bottom;
    const drop = this.fall * this.fall * 240;
    const put = (cx: number, cy: number, s: number, r: number) => {
      const w = 320 * s;
      const h = 358 * s;
      c.save();
      c.translate(cx, cy);
      c.rotate(r);
      c.drawImage(this.iceI!, -w / 2, -h * 0.5536, w, h);
      c.restore();
    };
    if (this.kind === "sphere") {
      const s = Math.min(1, (half * 0.86) / (0.33 * UNIT));
      const r = 0.33 * UNIT * s;
      put(W / 2, Math.min(bottom - r, Math.max(top + r * 0.62, at(0.99)[0] * H + r * 0.5)) - drop, s, 0.2 + this.sx * 0.1);
    } else if (this.kind === "crushed") {
      const s = half / (0.46 * UNIT);
      put(W / 2, Math.min(bottom - 0.3 * UNIT * s, top + 0.16 * UNIT * s) - drop, s, 0);
      if (lv > 0.3) put(W / 2 + 4, Math.min(bottom - 0.26 * UNIT * s, top + 0.58 * UNIT * s) - drop, s * 0.92, 2.6);
    } else {
      const tall = this.kind === "collins";
      const s = Math.min(1, (half * 1.5) / (0.44 * UNIT));
      const size = (tall ? 0.98 : 0.42) * UNIT * s;
      for (let i = 0; i < this.iceN; i++) {
        const y = Math.max(at(1)[0] * H - size * 0.1, Math.min(bottom - size * 0.55 - (this.iceN - 1 - i) * size * 0.93, top + size * (0.32 + i * 0.93)));
        if (tall && i > 0 && bottom - top < size * 1.5) break;
        const w = wide(y + size * 0.3);
        put(W / 2 + (i % 2 ? 1 : -1) * Math.min(Math.max(0, w - size * 0.52), 22) + this.sx * 4, y - drop, s * (w < size * 0.45 ? w / (size * 0.5) : 1), (i % 2 ? -0.16 : 0.12) + this.sx * 0.12);
      }
    }
  }

  tick(dt: number, t: number) {
    if (!this.ok || !this.m) return;
    const d = this.vol - this.show;
    this.show += this.calm ? d : d * (1 - Math.exp(-dt * 9));
    if (Math.abs(d) < 0.15) this.show = this.vol;
    // the surface is a spring
    this.vx += (-46 * this.sx - 3.4 * this.vx) * dt;
    this.sx += this.vx * dt;
    this.sy *= Math.exp(-dt * 2.6);
    this.fall = this.calm ? 0 : Math.max(0, this.fall - dt * 3.2);
    const k = this.calm ? 1 : 1 - Math.exp(-dt * 5);
    let cd = 0;
    this.col = this.col.map((v, i) => {
      cd += Math.abs(this.to[i] - v);
      return v + (this.to[i] - v) * k;
    });
    this.op += (this.opTo - this.op) * k;
    const moving = Math.abs(d) > 0.15 || Math.abs(this.sx) + Math.abs(this.vx) > 0.004 || this.sy > 0.02 || cd > 0.01 || this.fall > 0 || (this.fizz > 0 && !this.calm);
    if (!moving && !this.dirty) return;
    this.dirty = false;
    const g = this.g!;
    const u = this.u;
    const lv = (this.lv = this.level(this.show));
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
    g.uniform2f(u.S!, this.sx, this.sy);
    g.uniform1f(u.Q!, this.foam);
    g.uniform1f(u.X!, 1.08);
    g.uniform1f(u.K!, this.m.clear ? 0 : 1);
    g.viewport(0, 0, W, H);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
  destroy() {
    this.g?.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
