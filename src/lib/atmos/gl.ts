/**
 * The effects' engine (roadmap: the worlds' atmospheres, Dec 2026). One small WebGL 1 stage per effect: a canvas,
 * a triangle that covers it, one fragment shader that draws the whole picture, and a loop that
 *  · draws at 60 or 30 frames a second (an ambient scene needs no more than 30),
 *  · stops while the tab is hidden and when the effect is gone,
 *  · drops the canvas's sharpness a step when frames come slowly (quality.ts), and gives up at the last step,
 *    so the page keeps the world's drawn backdrop.
 * WebGL 1 and GLSL ES 1.0 only, no extensions: every phone that can run the site can run this, and where it cannot
 * (`atmosOK()` false: no WebGL, reduced motion, data saver) nothing is drawn and nothing is missing.
 * Browser-only: call it from effects, never while rendering.
 */
import { WINDOW, canvasSize, nextScale } from "./quality";

export const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

/** May this visitor's browser run an effect? Asked once per page. */
export function atmosOK(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl", { failIfMajorPerformanceCaveat: true }) || c.getContext("experimental-webgl"));
  } catch {
    return false;
  }
}

export type Uniforms = Record<string, number | number[] | Float32Array>;

export type Stage = {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  /** the canvas's size in its own pixels, after the last resize */
  size: [number, number];
  draw: (u: Uniforms) => void;
  /** sharpness: a step of quality.ts STEPS */
  scale: number;
  resize: () => void;
  dispose: () => void;
};

/** A stage on a canvas sized by CSS; `frag` draws it. Null when the shader cannot be built (logged once). */
export function stage(canvas: HTMLCanvasElement, frag: string, scale = 1): Stage | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("atmos: shader", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  };
  const vs = shader(gl.VERTEX_SHADER, VERT);
  const fs = shader(gl.FRAGMENT_SHADER, `precision highp float;\n${frag}`);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn("atmos: link", gl.getProgramInfoLog(prog));
    return null;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  // one triangle larger than the screen: no seam down the middle
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

  const where = new Map<string, WebGLUniformLocation | null>();
  const loc = (name: string) => {
    if (!where.has(name)) where.set(name, gl.getUniformLocation(prog, name));
    return where.get(name)!;
  };
  const st: Stage = {
    gl,
    canvas,
    size: [1, 1],
    scale,
    resize() {
      const r = canvas.getBoundingClientRect();
      const [w, h] = canvasSize(r.width, r.height, window.devicePixelRatio, st.scale);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      st.size = [w, h];
      gl.viewport(0, 0, w, h);
    },
    draw(u) {
      gl.uniform2f(loc("uRes"), st.size[0], st.size[1]);
      for (const [k, v] of Object.entries(u)) {
        const l = loc(k);
        if (!l) continue;
        if (typeof v === "number") gl.uniform1f(l, v);
        else if (k.endsWith("4")) gl.uniform4fv(l, v);
        else if (k.endsWith("3")) gl.uniform3fv(l, v);
        else if (k.endsWith("2")) gl.uniform2fv(l, v);
        else gl.uniform1fv(l, v);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
  st.resize();
  return st;
}

/**
 * Runs `frame(seconds since start, seconds since last frame)` at `fps` until the returned stop() or until the
 * device proves too slow (then `onGiveUp`). `fps` may be a function: an ambient scene asks for 30 and for 60 while
 * something moves (a ring, a beam). Resizes the stage with its canvas.
 */
export function loop(st: Stage, frame: (t: number, dt: number) => void, opt: { fps?: 30 | 60 | (() => 30 | 60); onGiveUp?: () => void } = {}) {
  const rate = (): 30 | 60 => (typeof opt.fps === "function" ? opt.fps() : (opt.fps ?? 60));
  let raf = 0;
  let last = 0;
  let t0 = 0;
  let times: number[] = [];
  let live = true;
  const ro = new ResizeObserver(() => st.resize());
  ro.observe(st.canvas);
  const tick = (now: number) => {
    if (!live) return;
    raf = requestAnimationFrame(tick);
    if (!t0) t0 = last = now;
    // at 30 fps every other screen frame is skipped (a little early is fine: the screen's frames are not exact)
    const fps = rate();
    if (now - last < 1000 / fps - 4) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    // a frame is judged against the rate it was meant for: 30 fps frames count at half their length
    if (last !== t0) times.push(fps === 30 ? (now - last) / 2 : now - last);
    last = now;
    frame((now - t0) / 1000, dt);
    if (times.length >= WINDOW) {
      const next = nextScale(times, st.scale, 60);
      times = [];
      // a test may keep the effect on a machine with no graphics card (Playwright's software GL): window.__atmosKeep
      if (next === null && (window as Window & { __atmosKeep?: boolean }).__atmosKeep) return;
      if (next === null) {
        stop();
        opt.onGiveUp?.();
      } else if (next !== st.scale) {
        st.scale = next;
        st.resize();
      }
    }
  };
  const vis = () => {
    cancelAnimationFrame(raf);
    if (document.hidden || !live) return;
    // back from hidden: start the clock where it was, so a scene does not jump
    const gap = last ? performance.now() - last : 0;
    t0 += gap;
    last = 0;
    times = [];
    raf = requestAnimationFrame((now) => {
      last = now;
      tick(now);
    });
  };
  document.addEventListener("visibilitychange", vis);
  raf = requestAnimationFrame(tick);
  function stop() {
    live = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    document.removeEventListener("visibilitychange", vis);
  }
  return stop;
}
