// the live glass: an empty vessel, the same vessel full of plain light, and a liquid drawn between them
"use strict";
(() => {
const FS = `#version 300 es
precision highp float;
uniform sampler2D A,B,I;uniform vec4 P[41];uniform float L,T,V,O,N;uniform vec2 S;uniform vec3 C[4];uniform float E[4];uniform float Q;uniform float X;
in vec2 q;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec4 at(float t){t=clamp(t,0.,1.)*40.;int i=int(min(39.,floor(t)));return mix(P[i],P[i+1],t-float(i));}
void main(){
 vec4 a=texture(A,q);float v0=P[0].x,v1=P[40].x;
 float x=q.x-.5,t=(v0-q.y)/(v0-v1);
 vec4 s=at(L);float tilt=S.x*x/max(s.y,.02)*.02+S.y*sin(x*60.+T*9.)*.0016;
 float w=at(t).y,wf=at(t+at(t).z*.6/(v0-v1)).y;w=max(w,wf);
 float cy=s.x+tilt,e=x/max(s.y,.001),r=sqrt(max(0.,1.-e*e)),fr=cy+s.z*r,bk=cy-s.z*r;
 float px=1.2/${"928."};
 float side=1.-smoothstep(w-.0035,w+.0015,abs(x));
 float bot=1.-smoothstep(v0+P[0].z*.2+.004,v0+P[0].z*.2+.012,q.y);
 float body=side*bot*smoothstep(fr-px,fr+px,q.y)*step(.002,L);
 float surf=step(abs(e),1.)*smoothstep(bk-px,bk+px,q.y)*(1.-smoothstep(fr-px,fr+px,q.y))*step(.004,L);
 float R=max(w,.01),th=2.*sqrt(max(0.,1.-min(1.,(x/R)*(x/R))))*R/.2;
 int k=0;for(int i=0;i<3;i++)if(t>E[i])k=i+1;vec3 c=C[k];
 vec3 ab=-log(clamp(c,vec3(.012),vec3(.985)));
 float cl=(1.-O)*(1.-Q)*(1.-smoothstep(.05,.32,max(ab.r,max(ab.g,ab.b))));
 vec4 f=texture(B,q);f.rgb/=max(f.a,.001);float lum=dot(f.rgb,vec3(.33,.45,.22));
 vec3 lit=pow(vec3(max(lum,.0)),vec3(.9))*1.16;
 vec3 tr=exp(-ab*(.35+.65*th)*mix(1.,.82,O));
 vec3 sol=c*(.34+.72*sqrt(max(0.,1.-pow(x/R,2.)*.8)))*(.82+.25*smoothstep(.5,-.6,x/R));
 vec3 g=mix(lit*tr+pow(lum,5.)*.35,sol+pow(lum,6.)*.25,O);
 float dep=clamp((q.y-fr)/max(.001,v0-s.x),0.,1.);g*=1.06-.2*dep;
 if(N>.5){vec2 u=q*vec2(640.,928.)/5.;u.y+=T*(9.+7.*h(vec2(floor(u.x),2.)));vec2 i=floor(u),z=fract(u)-.5;float b=step(.93,h(i))*smoothstep(.34,.2,length(z))*smoothstep(.1,.25,length(z));g+=b*.42;}
 vec4 ic=texture(I,q);vec3 icc=ic.rgb/max(ic.a,.001);float under=body;
 vec4 col=vec4(0.);
 col=vec4(icc,1.)*ic.a*(1.-max(under,surf))*side;
 vec3 gi=mix(g,mix(g*(.62+icc*.8),icc*tr*1.1+g*.25,.35*(1.-O)),ic.a*(1.-O*.85));
 col=mix(col,vec4(gi*mix(1.,.78,cl),1.),under*mix(.97,.62,cl));
 vec3 sc=mix(c*(.62+.3*smoothstep(-1.,.6,e))+.07,c*.98+.05,O)+pow(max(0.,1.-abs(e+.35)*1.7),3.)*.22*(1.-O);sc=mix(sc,vec3(.96,.92,.86)*(.9+.08*h(floor(q*vec2(640.,928.)/3.))),Q);
 sc=mix(sc,sc*(.55+icc*.7),ic.a*.6*(1.-Q));
 float rim=smoothstep(.86,1.,length(vec2(e,(q.y-cy)/max(s.z,.001))));sc+=rim*.13;
 col=mix(col,vec4(sc*mix(1.,.8,cl),1.),surf*mix(mix(.66,.34,cl)+rim*.34,1.,max(O,Q)));
 if(Q>.5){float fb=side*smoothstep(fr-px,fr+px,q.y)*(1.-smoothstep(fr+.028,fr+.034,q.y))*step(.03,L);col=mix(col,vec4(vec3(.95,.905,.84)*(.62+.42*sqrt(max(0.,1.-pow(x/R,2.)))),1.),fb);}
 // the vessel's own light lies over everything
 vec3 as=a.rgb/max(a.a,.001);float hi=max(as.r,max(as.g,as.b));float inside=max(under,surf);
 float al=mix(a.a,a.a*smoothstep(.42,.95,hi)*.85,inside);
 col=vec4(col.rgb*(1.-al)+as*al,1.*(col.a+al*(1.-col.a)));col.rgb*=1.;
 float A2=max(max(under*mix(1.,.72,cl),surf*mix(1.,.45,cl))*.985,max(a.a,ic.a*side));
 vec3 rgb=col.rgb;if(inside<.99){vec3 e2=as*a.a+icc*ic.a*side*(1.-a.a);rgb=mix(e2,col.rgb,inside);}
 o=vec4(rgb*X,A2);
}`;
const M = window.P.M, cache = new Map();
// pictures travel in packs (pk/*.json); this hands one out as an address the page may also read
const packs = new Map(), addr = new Map();
const pack = (n) => { if (!packs.has(n)) packs.set(n, fetch(`pk/${n}.json`).then((r) => { if (!r.ok) throw 0; return r.json(); }).catch((e) => { packs.delete(n); throw e; })); return packs.get(n); };
const pix = window.pix = async (u) => { if (addr.has(u)) return addr.get(u); const n = window.P.K[u]; if (!n) throw u; const s = atob((await pack(n))[u]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); if (!addr.has(u)) addr.set(u, URL.createObjectURL(new Blob([b], { type: "image/webp" }))); return addr.get(u); };
const fill = (e) => { const u = e.dataset.u; pix(u).then((s) => { if (e.dataset.u !== u) return; if (e.tagName === "IMG") e.src = s; else e.style.backgroundImage = `url(${s})`; }, () => e.dispatchEvent(new Event("error"))); };
const near = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { near.unobserve(x.target); fill(x.target); } }), { rootMargin: "500px", scrollMargin: "500px" });
const want = (e) => (e.loading === "lazy" && e.tagName === "IMG" ? near.observe(e) : fill(e));
new MutationObserver((l) => l.forEach((m) => { if (m.type === "attributes") return want(m.target); m.addedNodes.forEach((n) => { if (n.nodeType !== 1) return; if (n.dataset.u) want(n); n.querySelectorAll("[data-u]").forEach(want); }); })).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-u"] });
const img = (u) => { if (!cache.has(u)) cache.set(u, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { cache.delete(u); no(u); };
  // read as bytes first: a sandboxed page may show its own pictures but not read their pixels
  const k = u.replace(".webp", ""); (window.P.K[k] ? pix(k) : fetch(u).then((r) => { if (!r.ok) throw 0; return r.blob(); }).then((b) => URL.createObjectURL(b))).then((s) => { i.src = s; }, () => { i.src = u; }); })); return cache.get(u); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
class Glass {
  constructor(cv) {
    this.cv = cv; cv.width = 640; cv.height = 928; const g = this.g = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); this.ok = !!g; if (!g) return;
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(o)); this.ok = false; } return o; };
    const p = this.p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, "#version 300 es\nin vec2 a;out vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}")); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); if (!this.ok) return; g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, "a"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    this.u = {}; for (const k of ["A", "B", "I", "P", "L", "T", "V", "O", "N", "S", "C", "E", "Q", "X"]) this.u[k] = g.getUniformLocation(p, k);
    this.tx = [0, 1, 2].map((i) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); for (const [x, y] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, x, y); return t; });
    g.uniform1i(this.u.A, 0); g.uniform1i(this.u.B, 1); g.uniform1i(this.u.I, 2);
    this.ice = document.createElement("canvas"); this.ice.width = 640; this.ice.height = 928; this.ix = this.ice.getContext("2d");
    this.vol = 0; this.show = 0; this.col = [.96, .95, .92]; this.to = this.col.slice(); this.op = 0; this.opTo = 0; this.kind = "none"; this.iceN = 0; this.iceY = 0; this.sx = 0; this.vx = 0; this.sy = 0; this.foam = 0; this.fiz = 0; this.bands = null; this.dirty = true; this.br = 1;
  }
  async vessel(k) {
    this.key = k; const m = M.l.v[k]; this.cv.parentElement?.style.setProperty("--f", ((m.f || .38) / .38).toFixed(3)); let a, b; try { [a, b] = await Promise.all([img(`l/${k}-shell.webp`), m.clear ? img(`l/${k}-fill.webp`) : img(`l/${k}-shell.webp`)]); } catch { return false; } if (this.key !== k) return false;
    this.m = m; const g = this.g; [a, b].forEach((i, n) => { g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, this.tx[n]); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); });
    const f = new Float32Array(164); m.p.forEach((r, i) => f.set(r, i * 4)); g.uniform4fv(this.u.P, f); this.cap = m.p[Math.round(m.lv * 40)][3]; this.dirty = true; return true;
  }
  // ml of liquid -> how high it stands (ice pushes it up)
  level(ml) { const p = this.m.p, want = Math.min(ml + this.push(), p[39][3]); if (ml <= 0) return 0; for (let i = 1; i < 41; i++) if (p[i][3] >= want) return (i - 1 + (want - p[i - 1][3]) / Math.max(1, p[i][3] - p[i - 1][3])) / 40; return .975; }
  push() { if (!this.iceN) return 0; return { cube: 40 * this.iceN, sphere: 78, collins: 62 * this.iceN, crushed: 95 }[this.kind] * Math.min(1, this.vol / 60) * Math.min(1, (this.m.p[Math.round(this.m.lv * 40)][3]) / 300); }
  async setIce(kind, n) { this.kind = kind; this.iceN = 0; this.iceI = null; if (kind !== "none") { try { this.iceI = await img(`l/i-${kind}.webp`); } catch {} if (this.kind !== kind) return; this.iceN = n ?? { cube: 3, sphere: 1, collins: 2, crushed: 1 }[kind]; this.fall = 1; } this.dirty = true; }
  liquid(hex, op, now) { this.to = rgb(hex); this.opTo = op ? 1 : 0; if (now) { this.col = this.to.slice(); this.op = this.opTo; } this.dirty = true; }
  nudge(v) { this.vx += v; this.sy = Math.min(1.6, this.sy + Math.abs(v) * .25); this.dirty = true; }
  drawIce(lv) {
    const c = this.ix, W = 640, H = 928, p = this.m.p; c.clearRect(0, 0, W, H); if (!this.iceN || !this.iceI) return;
    const at = (t) => p[Math.max(0, Math.min(40, Math.round(t * 40)))], bottom = p[1][0] * H, half = Math.max(...p.map((r) => r[1])) * W, u = 320, base = this.m.p, wAt = (y) => { let b = base[0]; for (const r of base) if (r[0] * H >= y) b = r; return b[1] * W; };
    c.save(); const top = lv > 0 ? at(lv)[0] * H : bottom, put = (cx, cy, s, r) => { const w = 320 * s, h = 358 * s; c.save(); c.translate(cx, cy); c.rotate(r); c.drawImage(this.iceI, -w / 2, -h * .5536, w, h); c.restore(); }, drop = this.fall * this.fall * 240;
    if (this.kind === "sphere") { const s = Math.min(1, half * .86 / (.33 * u)), r = .33 * u * s; put(W / 2, Math.min(bottom - r, Math.max(top + r * .62, at(.99)[0] * H + r * .5)) - drop, s, .2 + this.sx * .1); }
    else if (this.kind === "crushed") { const s = half / (.46 * u); put(W / 2, Math.min(bottom - .3 * u * s, top + .16 * u * s) - drop, s, 0); if (lv > .3) put(W / 2 + 4, Math.min(bottom - .26 * u * s, top + .58 * u * s) - drop, s * .92, 2.6); }
    else { const tall = this.kind === "collins", hh = tall ? .49 : .21, s = Math.min(1, half * (tall ? 1.5 : 1.5) / (.44 * u)), sz = hh * 2 * u * s; for (let i = 0; i < this.iceN; i++) { const y = Math.min(bottom - sz * .55 - (this.iceN - 1 - i) * sz * .93, top + sz * (.32 + i * .93)), yy = Math.max(at(1)[0] * H - sz * .1, y); if (tall && i > 0 && (bottom - top) < sz * 1.5) break; const w = wAt(yy + sz * .3), off = Math.max(0, w - sz * .52); put(W / 2 + (i % 2 ? 1 : -1) * Math.min(off, 22) + this.sx * 4, yy - drop, s * (w < sz * .45 ? w / (sz * .5) : 1), (i % 2 ? -.16 : .12) + this.sx * .12); } }
    c.restore();
  }
  tick(dt, t) {
    if (!this.ok || !this.m) return false; const tgt = this.vol, d = tgt - this.show; this.show += calm ? d : d * (1 - Math.exp(-dt * 9)); if (Math.abs(d) < .15) this.show = tgt;
    const a = -46 * this.sx - 3.4 * this.vx; this.vx += a * dt; this.sx += this.vx * dt; this.sy *= Math.exp(-dt * 2.6); this.fall = Math.max(0, (this.fall || 0) - dt * 3.2);
    const k = 1 - Math.exp(-dt * 5); let cd = 0; this.col = this.col.map((v, i) => { const e = this.to[i] - v; cd += Math.abs(e); return v + e * k; }); this.op += (this.opTo - this.op) * k;
    const moving = Math.abs(d) > .15 || Math.abs(this.sx) + Math.abs(this.vx) > .004 || this.sy > .02 || cd > .01 || this.fall > 0 || this.fiz > 0; if (!moving && !this.dirty) return false; this.dirty = false;
    const g = this.g, u = this.u, lv = this.level(this.show); this.lv = lv; this.drawIce(lv);
    g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, this.tx[2]); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, this.ice);
    const B = this.bands, cs = [], es = []; if (B?.length) { let s = 0; const tot = B.reduce((x, b) => x + b[1], 0); for (let i = 0; i < 4; i++) { const b = B[Math.min(i, B.length - 1)]; cs.push(...rgb(b[0])); s += i < B.length ? b[1] : 0; es.push(i < B.length - 1 ? this.level(s) : 9); } } else for (let i = 0; i < 4; i++) { cs.push(...this.col); es.push(9); }
    g.uniform3fv(u.C, cs); g.uniform1fv(u.E, es); g.uniform1f(u.L, lv); g.uniform1f(u.T, calm ? 1 : t % 500); g.uniform1f(u.O, B?.length ? .55 : this.op); g.uniform1f(u.N, this.fiz); g.uniform2f(u.S, this.sx, this.sy); g.uniform1f(u.Q, this.foam); g.uniform1f(u.X, this.br);
    g.viewport(0, 0, 640, 928); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3); return true;
  }
}
window.Glass = Glass; window.loadImg = img;

/* the site's own maths, on the page */
const I = window.P.I, hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const dil = (m, a) => m === "shake" || m === "dryshake" ? Math.max(.15, -1.567 * a * a + 1.742 * a + .203) : m === "stir" ? Math.max(.1, -1.21 * a * a + 1.246 * a + .145) : m === "blend" ? .6 : m === "swizzle" ? .35 : m === "layer" ? 0 : .2;
const TOP = new Set(["soda", "tonic", "ginger-beer", "ginger-ale", "cola", "lemonade", "pink-tonic", "kombucha", "kvass", "champagne", "prosecco", "sparkling-rose", "zero-sparkling"]);
window.analyse = (parts, method) => {
  let vol = 0, alc = 0, su = 0, ac = 0, cw = 0, ow = 0, pw = 0; const c3 = [0, 0, 0], pr = { sweet: 0, sour: 0, bitter: 0, strong: 0, fresh: 0, aromatic: 0 };
  for (const [id, ml] of parts) { const g = I[id]; if (!g) continue; vol += ml; alc += ml * g.a; su += ml * g.s / 100; ac += ml * g.t / 100; const w = ml * (g.q ?? 1); hex(g.c).forEach((v, i) => (c3[i] += v * w)); cw += w; if (g.op) ow += ml; const f = Math.max(ml, g.k === "bitters" ? 8 : ml === 0 ? 6 : 0) ** .7; for (const k in pr) pr[k] += g.f[k] * f; pw += f; }
  if (!vol) return null; const raw = alc / vol, top = parts.some((p) => TOP.has(p[0])), dl = dil(method, raw) * (top ? .5 : 1), fin = vol * (1 + dl), sugar = su / fin * 100, acid = ac / fin * 100, abv = alc / fin;
  for (const k in pr) pr[k] = Math.min(5, pr[k] / (pw || 1)); pr.strong = Math.min(5, abv * 20);
  const style = acid < .25 ? (abv > .18 ? "spirit" : "long") : "sour"; let b = 0, tip = null;
  if (style === "sour") { const r = sugar / Math.max(acid, .01); b = Math.max(-1, Math.min(1, Math.log(r / 10) / Math.log(2))); if (r > 14) tip = ["lemon", Math.round((su / 10 - ac) / .06 / 5) * 5]; else if (r < 7) tip = ["simple", Math.round((ac * 10 - su) / .615 / 5) * 5]; }
  else if (style === "spirit") b = Math.max(-1, Math.min(1, (sugar - 4) / 6)); else b = Math.max(-1, Math.min(1, (sugar - 6) / 8));
  if (tip && tip[1] <= 0) tip = null;
  return { vol, fin, abv, sugar, acid, b, style, col: cw > 0 ? "#" + c3.map((v) => Math.round(v / cw).toString(16).padStart(2, "0")).join("") : "#f4f1e8", op: ow / vol > .25, pr, tip, fiz: top };
};
window.TOPS = TOP;
})();
