import type { Picture } from "@/lib/stage/assets";
import { FULL_VS, HANG_FS, PETAL_FS, PETAL_VS, PETALS, ROOM_FS, ROOM_VS, TILE_FS } from "@/lib/stage/roomShader";

/** the net the room is hung on: fine enough that a column's edge stays an edge */
const NX = 56;
const NY = 96;
const TILE = 512;

/** what one frame of the room needs (names as in roomShader.ts) */
export interface RoomLook {
  P: [number, number];
  C: number[];
  S: number[];
  M: number[];
  K: number;
  L: number;
  T: number;
  /** the world's place in WORLD_IDS */
  W: number;
  /** where a glint is, and the horizon */
  G: [number, number, number];
  F: [number, number];
  /** the light in the hand */
  H: [number, number, number];
}

const fract = (x: number) => x - Math.floor(x);
const hash = (x: number) => fract(Math.sin(x * 127.1) * 43758.5453);
/** a lamp's flicker: the same for the whole picture, so it is worked out once a frame */
function flicker(t: number): number {
  const n = (p: number) => {
    const i = Math.floor(p);
    const f = p - i;
    return hash(i) + (hash(i + 1) - hash(i)) * f * f * (3 - 2 * f);
  };
  return n(t * 2.3) * 0.6 + n(t * 7 + 40) * 0.4 - 0.5;
}

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null>; at: number };

/** The room's own WebGL: null where it cannot be drawn (the picture under it stays). */
export class RoomGl {
  private full!: WebGLBuffer;
  private net!: WebGLBuffer;
  private netI!: WebGLBuffer;
  private quads!: WebGLBuffer;
  private pic!: WebGLTexture;
  private raw!: WebGLTexture;
  private hung!: WebGLTexture;
  private tile!: WebGLTexture;
  private fbo!: WebGLFramebuffer;
  private room!: Prog;
  private hang!: Prog;
  private petal: Prog | null = null;
  private ia = 1;

  static on(canvas: HTMLCanvasElement): RoomGl | null {
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false });
    if (!gl || gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 1) return null;
    const r = new RoomGl(gl, canvas);
    return r.ready() ? r : null;
  }
  private constructor(
    private gl: WebGLRenderingContext,
    private canvas: HTMLCanvasElement,
  ) {}

  private prog(vs: string, fs: string, names: string[]): Prog | null {
    const gl = this.gl;
    const p = gl.createProgram()!;
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const o = gl.createShader(t)!;
      gl.shaderSource(o, s);
      gl.compileShader(o);
      gl.attachShader(p, o);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const u: Prog["u"] = {};
    for (const n of names) u[n] = gl.getUniformLocation(p, n);
    return { p, u, at: gl.getAttribLocation(p, "p") };
  }
  private texture(unit: number, wrap: number, w = 0, h = 0): WebGLTexture {
    const gl = this.gl;
    const t = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, x] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    return t;
  }
  private use(g: Prog, buffer: WebGLBuffer, size: number) {
    const gl = this.gl;
    gl.useProgram(g.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(g.at);
    gl.vertexAttribPointer(g.at, size, gl.FLOAT, false, 0, 0);
  }
  /** draw over a texture instead of the screen */
  private paint(t: WebGLTexture, w: number, h: number) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.viewport(0, 0, w, h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  private ready(): boolean {
    const gl = this.gl;
    const tile = this.prog(FULL_VS, TILE_FS, []);
    const hang = this.prog(FULL_VS, HANG_FS, ["A", "Z", "N", "R", "I"]);
    const room = this.prog(ROOM_VS, ROOM_FS, ["A", "Z", "N", "P", "C", "S", "M", "K", "L", "T", "W", "Y", "G", "F", "H", "ca", "ia"]);
    if (!tile || !hang || !room) return false;
    this.hang = hang;
    this.room = room;
    const buffer = (kind: number, data: BufferSource) => {
      const b = gl.createBuffer()!;
      gl.bindBuffer(kind, b);
      gl.bufferData(kind, data, gl.STATIC_DRAW);
      return b;
    };
    this.full = buffer(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]));
    const at = new Float32Array((NX + 1) * (NY + 1) * 2);
    const ix = new Uint16Array(NX * NY * 6);
    for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) at.set([i / NX, j / NY], 2 * k++);
    for (let j = 0, k = 0; j < NY; j++)
      for (let i = 0; i < NX; i++, k += 6) {
        const a = j * (NX + 1) + i;
        const b = a + NX + 1;
        ix.set([a, b, a + 1, a + 1, b, b + 1], k);
      }
    this.net = buffer(gl.ARRAY_BUFFER, at);
    this.netI = buffer(gl.ELEMENT_ARRAY_BUFFER, ix);
    this.fbo = gl.createFramebuffer()!;
    // units: 0 the picture, 1 what is hung, 2 the tile, 3 the depth as it came
    this.pic = this.texture(0, gl.CLAMP_TO_EDGE);
    this.hung = this.texture(1, gl.CLAMP_TO_EDGE);
    this.tile = this.texture(2, gl.REPEAT, TILE, TILE);
    this.raw = this.texture(3, gl.CLAMP_TO_EDGE);
    this.use(tile, this.full, 2);
    this.paint(this.tile, TILE, TILE);
    this.use(hang, this.full, 2);
    gl.uniform1i(hang.u.A!, 0);
    gl.uniform1i(hang.u.Z!, 3);
    gl.uniform1i(hang.u.N!, 2);
    gl.useProgram(room.p);
    gl.uniform1i(room.u.A!, 0);
    gl.uniform1i(room.u.Z!, 1);
    gl.uniform1i(room.u.N!, 2);
    return true;
  }

  /** another room is hung: its picture and its depth */
  set(a: Picture, z: Picture) {
    const gl = this.gl;
    const put = (unit: number, t: WebGLTexture, img: Picture) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    };
    put(0, this.pic, a);
    put(3, this.raw, z);
    this.ia = a.width / a.height;
    const w = z.width * 2;
    const h = z.height * 2;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.hung);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    // a texture is never read while it is painted
    gl.bindTexture(gl.TEXTURE_2D, null);
    this.use(this.hang, this.full, 2);
    gl.uniform2f(this.hang.u.R!, w, h);
    gl.uniform1f(this.hang.u.I!, this.ia);
    this.paint(this.hung, w, h);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.hung);
  }

  /** one frame, in a canvas of w × h pixels */
  draw(w: number, h: number, o: RoomLook) {
    const gl = this.gl;
    const u = this.room.u;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    this.use(this.room, this.net, 2);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.netI);
    gl.uniform2f(u.P!, o.P[0], o.P[1]);
    gl.uniform2f(u.C!, o.C[0], o.C[1]);
    gl.uniform2f(u.S!, o.S[0], o.S[1]);
    gl.uniform2f(u.M!, o.M[0], o.M[1]);
    gl.uniform1f(u.K!, o.K);
    gl.uniform1f(u.L!, o.L);
    gl.uniform1f(u.T!, o.T);
    gl.uniform1f(u.W!, o.W);
    gl.uniform1f(u.Y!, o.F[0] ? flicker(o.T) : 0);
    gl.uniform1f(u.ca!, w / h);
    gl.uniform1f(u.ia!, this.ia);
    gl.uniform3f(u.G!, o.G[0], o.G[1], o.G[2]);
    gl.uniform2f(u.F!, o.F[0], o.F[1]);
    gl.uniform3f(u.H!, o.H[0], o.H[1], o.H[2]);
    gl.drawElements(gl.TRIANGLES, NX * NY * 6, gl.UNSIGNED_SHORT, 0);
    if (o.W === 4) this.petals(w / h, o);
  }
  private petals(ca: number, o: RoomLook) {
    const gl = this.gl;
    if (!this.petal) {
      this.petal = this.prog(PETAL_VS, PETAL_FS, ["T", "ca", "L"]);
      if (!this.petal) return;
      const at: number[] = [];
      for (let k = 0; k < PETALS; k++) for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) at.push(x, y, k);
      this.quads = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quads);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(at), gl.STATIC_DRAW);
    }
    this.use(this.petal, this.quads, 3);
    gl.uniform1f(this.petal.u.T!, o.T);
    gl.uniform1f(this.petal.u.ca!, ca);
    gl.uniform1f(this.petal.u.L!, o.L);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLES, 0, PETALS * 6);
    gl.disable(gl.BLEND);
  }
}
