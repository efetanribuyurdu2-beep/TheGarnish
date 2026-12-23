"use strict";
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], P = window.P, M = P.M, C = P.C, ING = P.I, room = $("#room"), viewEl = $("#view"), bar = $("#bar"), scene = $("#scene");
const BY = Object.fromEntries(C.map((c) => [c.i, c])), IDS = ["maison", "anatolia", "cosmos", "jazz", "sakura", "alchemist", "tiki", "boreal", "riviera"];
const SAY = { maison: "Masan hazır. Işıklar kısık, bar sessiz.", anatolia: "Buyur otur, akşam sofrası yeni kuruldu.", cosmos: "Dışarısı sessiz. Tek ışık kadehinde.", jazz: "Kapı arkandan kapandı. Çay fincanına aldanma.", sakura: "Usta bu akşam tek bir bardağa bakıyor.", alchemist: "Terazi dengede, şişeler etiketli. Formülü seç.", tiki: "Güneş batıyor, buz yeni kırıldı.", boreal: "Dışarıda aurora, içeride tek bir mum.", riviera: "Mahzenin serininden denize bakan masa senin." };
const TRIO = { maison: ["vesper", "diamant", "white-lady"], anatolia: ["nar-sumak-sour", "gul-raki-highball", "kizilcik-sour"], cosmos: ["nebula", "supernova", "orion"], jazz: ["bees-knees", "aviation", "sazerac"], sakura: ["hanami-sour", "yozakura", "yuzu-whisky-sour"], alchemist: ["last-word", "elixir-of-life", "night-tincture"], tiki: ["mai-tai", "pina-colada", "zombie"], boreal: ["aurora", "midnight-sun", "taiga"], riviera: ["limoncello-spritz", "kir-royal", "aegean-garden"] };
const DEEP = { maison: 3.2, anatolia: 3.2, cosmos: 2.3, jazz: 1.9, sakura: 3.2, alchemist: 3.2, tiki: 2.1, boreal: 2.3, riviera: 2.7 };
const LAB = { maison: "Le Grand Bar bu gece senin", anatolia: "Tezgâhın arkasına geç", cosmos: "Yörüngede bir kadeh kur", jazz: "Kapı kilitli, bar açık", sakura: "Ustanın yerine geç", alchemist: "Formülünü yaz", tiki: "Kabuğu kır, romu dök", boreal: "Aurora sönmeden karıştır", riviera: "Mahzenin anahtarı sende" };
// horizon and the flame or lamp that breathes, per picture
const HZ = { maison: { p: [0, .06, .16], d: [0, .82, .1] }, anatolia: { p: [0, 0, 0], d: [0, 0, 0] }, cosmos: { p: [.46, 0, 0], d: [.4, 0, 0] }, jazz: { p: [0, .85, .24], d: [0, .88, .13] }, sakura: { p: [0, 0, 0], d: [0, 0, 0] }, alchemist: { p: [0, 0, 0], d: [0, 0, 0] }, tiki: { p: [.42, .1, .1], d: [.32, .91, .06] }, boreal: { p: [.4, .95, .5], d: [.42, .47, .5] }, riviera: { p: [.44, 0, 0], d: [.32, 0, 0] } };
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, wideQ = matchMedia("(min-width:860px)"), wide = () => wideQ.matches, v = () => (wide() ? "d" : "p");
const LN = (n) => (/[ğşıİçöüĞŞÇÖÜ]/.test(n) ? "tr" : "en"), wait = (ms) => new Promise((r) => setTimeout(r, calm ? Math.min(ms, 60) : ms)), load = window.loadImg, tr = (n) => String(n).replace(".", ","), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const fold = (s) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").replace(/ı/g, "i");
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// three of the display faces have no ğ: the letter keeps the face, the breve is laid over it
const BV = { tiki: 1, sakura: 1, anatolia: 1 }, DN = (n) => (BV[S.w] ? esc(n).replace(/ğ/g, '<span class="bv">g</span>').replace(/Ğ/g, '<span class="bv up">G</span>').replace(/İ/g, S.w === "anatolia" ? '<span class="bv dt">I</span>' : "İ") : esc(n));
const S = { w: "maison", at: "home", id: null, busy: false };

/* ---------- the room behind every page */
const cv = $("#gl"), gl = cv.getContext("webgl", { antialias: false, alpha: false }); let U = {}, pic = null, W = 0, tex = [];
if (gl) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}")); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, window.ROOM_FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  for (const k of "AZRICSMKLTWGF") U[k] = gl.getUniformLocation(pr, k);
  tex = [0, 1].map((i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; });
  gl.uniform1i(U.A, 0); gl.uniform1i(U.Z, 1);
}
// everything that moves eases toward its goal; sx,sy = where on the screen the drink stands
const now = { L: 0, K: 1, x: 0, y: 0, sx: .5, sy: .68, g: -1 }, to = { L: 0, K: 1, x: 0, y: 0, sx: .5, sy: .68 };
let last = 0, res = 1, slow = 0, drag = 0, sprites = [], live = null, tilt = 0;
const plate = () => M.pl[S.w + "-" + v()];
// a place on the bar: x to the right, y away from us, in glass widths
function place(y) { const p = plate(), a = p["0"], b = p["1.8"], ia = 1 / a[2], ib = 1 / b[2], w = 1 / (ia + (ib - ia) * y / 1.8), t = (w - a[2]) / (b[2] - a[2]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, w]; }
let cam = null, dz = null;
const under = (u, q) => { if (!dz) return .62; const i = clamp(Math.round(u * dz.width), 0, dz.width - 1), j = clamp(Math.round(q * dz.height), 0, dz.height - 1); return dz.data[(j * dz.width + i) * 4] / 255; };
function aim(W_, H_) {
  const ia = pic ? pic.naturalWidth / pic.naturalHeight : 1, ca = W_ / H_, sp = ca > ia ? [1, ia / ca] : [ca / ia, 1], k = 1 + (now.K - 1) * .84, b = plate()["0"], z = 1.035 * k, c = [b[0], b[1]], s = [now.sx, now.sy];
  const CC = [0, 1].map((i) => { const lo = s[i] * sp[i] / z + .012, hi = 1 - (1 - s[i]) * sp[i] / z - .012 + (i && S.at === "icki" && !wide() ? .22 : 0); return lo > hi ? (lo + hi) / 2 : clamp(c[i], lo, hi); });
  const idle = calm ? 0 : 1, T = last / 1000; cam = { W: W_, H: H_, sp, C: CC, S: s, K: now.K, M: [.022 * (now.x + drag + idle * Math.sin(T * .31) * .45), .014 * (now.y + idle * Math.sin(T * .23) * .4)] };
}
function at(x, y) { const [u, vv, w] = place(y), d = under(u + x * w, vv), k = 1 + (cam.K - 1) * (.84 + .18 * clamp(d / .75, 0, 1)), z = 1.035 * k, X = (cam.S[0] + (u + x * w - cam.C[0] - cam.M[0] * (d - .62)) * z / cam.sp[0]) * cam.W, Y = (cam.S[1] + (vv - cam.C[1] - cam.M[1] * (d - .62)) * z / cam.sp[1]) * cam.H; return [X, Y, w * z / cam.sp[0] * cam.W]; }
const BASE = 180; // css pixels per glass width a sprite is laid out at
function sprite(kind, id, o) {
  const m = kind === "live" ? [2, 2.9, .5, M.l.foot[1], 1.6] : M[kind][id]; if (!m) return null;
  const e = document.createElement("div"); e.className = "sp " + kind; e.dataset.id = id; const w = m[0] * BASE, h = m[1] * BASE, u = `${kind}/${id}`;
  e.style.cssText = `width:${w}px;height:${h}px;transform-origin:${m[2] * 100}% ${m[3] * 100}%`; const R = (kind === "live" ? .38 : kind === "b" ? m[5] : m[5]) || .35, F = 2 * R * BASE, X0 = m[2] * w, Y0 = m[3] * h, gl_ = kind === "d" && BY[id] ? BY[id].c : kind === "b" ? ING[id].c : "", sat = gl_ ? (([r, g, b]) => (Math.max(r, g, b) - Math.min(r, g, b)) / Math.max(1, Math.max(r, g, b)))([1, 3, 5].map((i) => parseInt(gl_.slice(i, i + 2), 16))) : 0, glow = sat > .55 ? gl_ : "";
  e.innerHTML = `<i class="am" style="width:${F * 2.7}px;height:${F * .82}px;left:${X0 - F * 1.35}px;top:${Y0 - F * .36}px"></i>${kind === "live" ? "" : `<img class="cs" data-u="${u}" alt="" style="transform-origin:${m[2] * 100}% ${m[3] * 100}%">`}<i class="sh" style="width:${F * 1.2}px;height:${F * .33}px;left:${X0 - F * .6}px;top:${Y0 - F * .15}px"></i>${glow ? `<i class="ca" style="--g:${glow};width:${F * 1.25}px;height:${F * .4}px;left:${X0 - F * .62}px;top:${Y0 - F * .02}px"></i>` : ""}` + (kind === "live" ? "" : `<img class="rf" data-u="${u}" alt="" style="transform-origin:50% ${m[3] * 100}%"><img data-u="${u}" alt="">`);
  bar.append(e); const s = Object.assign({ e, m, kind, id, x: 0, y: 0, s: 1, o: 1, b: S.w === "sakura" ? 1.16 : 1, r: 0, lift: 0, w, h, z: null }, o); s.n = { x: s.x, y: s.y, s: s.s, o: 0, b: s.b, r: s.r, lift: s.lift }; sprites.push(s); return s;
}
function wipe(keep = []) { for (const s of sprites) if (!keep.includes(s)) { s.gone = true; s.o = 0; setTimeout(() => s.e.remove(), 420); } sprites = sprites.filter((s) => !s.gone || true); setTimeout(() => (sprites = sprites.filter((s) => !s.gone)), 430); }
function frame(t) {
  requestAnimationFrame(frame); if (document.hidden || !pic) return;
  const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (dt > .034) { if (++slow > 45 && res > .5) { res *= .75; slow = 0; } } else slow = Math.max(0, slow - 1);
  const e = (k, s) => (now[k] += (to[k] - now[k]) * (calm ? 1 : 1 - Math.exp(-dt * s)));
  if (now.L < to.L) now.L = Math.min(to.L, now.L + dt / 1.5); else now.L = Math.max(to.L, now.L - dt / .34); if (calm) now.L = to.L;
  e("K", 3); e("sx", 3); e("sy", 3); e("x", 3); e("y", 3); if (now.g < 3) now.g += dt * .75;
  const w0 = room.clientWidth, h0 = room.clientHeight, dpr = Math.min(1.75, devicePixelRatio || 1) * res, w = Math.round(w0 * dpr), h = Math.round(h0 * dpr);
  aim(w0, h0);
  if (gl) {
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    const [hz, fu, fv] = HZ[S.w][v()]; gl.uniform2f(U.R, w, h); gl.uniform2f(U.I, pic.naturalWidth, pic.naturalHeight); gl.uniform2f(U.C, ...cam.C); gl.uniform2f(U.S, ...cam.S); gl.uniform2f(U.M, ...cam.M);
    gl.uniform1f(U.K, now.K); gl.uniform1f(U.L, now.L); gl.uniform1f(U.T, calm ? 3 : t / 1000 % 1000); gl.uniform1f(U.W, W); gl.uniform3f(U.G, calm ? -1 : now.g, 0, hz); gl.uniform2f(U.F, fu, fv); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const lit = Math.min(1, now.L * 1.3), k = calm ? 1 : 1 - Math.exp(-dt * 6);
  for (const s of sprites) {
    const n = s.n; for (const q in n) n[q] += (s[q] - n[q]) * k; const [X, Y, ppu] = at(n.x, n.y), sc = ppu / BASE * n.s; s.X = X; s.Y = Y; s.ppu = ppu * n.s;
    s.e.style.transform = `translate3d(${(X - s.m[2] * s.w).toFixed(2)}px,${(Y - s.m[3] * s.h - n.lift).toFixed(2)}px,0) scale(${sc.toFixed(4)}) rotate(${n.r.toFixed(2)}deg)`; s.e.style.opacity = (n.o * lit).toFixed(3);
    const z = s.z ?? Math.round(100 - n.y * 10); if (z !== s.zz) s.e.style.zIndex = s.zz = z; const f = n.b.toFixed(2); if (f !== s.ff) { s.ff = f; s.e.style.setProperty("--b", f); } const up = Math.round(n.lift + Math.abs(n.r)); if (up !== s.up) { s.up = up; s.e.style.setProperty("--on", clamp(1 - up / 26, 0, 1).toFixed(2)); }
  }
  live?.tick(dt, t / 1000);
}
async function showRoom() {
  const w = S.w, u = `s/${w}-b${v()}.webp`; let a, z; try { [a, z] = await Promise.all([load(u), load(u.replace(".webp", "-z.webp"))]); } catch { return; } if (w !== S.w || !u.includes("-b" + v())) return showRoom();
  if (gl) { [a, z].forEach((i, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); }); }
  else cv.style.background = `url(${u}) 50% 60%/cover`;
  { const c = document.createElement("canvas"); c.width = z.naturalWidth; c.height = z.naturalHeight; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(z, 0, 0); dz = x.getImageData(0, 0, c.width, c.height); }
  pic = a; W = IDS.indexOf(w); now.g = -1; to.L = S.light ?? 1; const k = IDS.indexOf(w); for (const j of [1, -1]) load(`s/${IDS.at((k + j) % 9)}-b${v()}.webp`).catch(() => {});
}
const look = (sx, sy, K, L) => { to.sx = sx; to.sy = sy; to.K = K; S.light = L; if (!S.busy) to.L = L; };

/* ---------- words shared by the pages */
const drip = (i, ml) => ING[i].k === "bitters" && ml > 0 && ml <= 6, say = (i, ml) => (ml ? tr(ml) + (drip(i, ml) ? " damla" : " ml") : "bir tutam"), amt = (ml, i) => (drip(i, ml) ? `<b>${tr(ml)}</b><small>damla</small>` : ml > 0 ? `<b>${String(ml).split(".")[0]}${String(ml).includes(".") ? "<i>," + String(ml).split(".")[1] + "</i>" : ""}</b><small>ml</small>` : `<small>bir tutam</small>`);
const short = (c, z) => (z && c.z ? c.z : c.p).filter((p) => p[1] >= 5).slice(0, 4).map((p) => ING[p[0]].n.replace(/ \(.*\)/, "")).join(", ");
const nm = (c, tag = "b") => `<${tag} lang="${LN(c.n)}">${esc(c.n)}</${tag}>`;
const href = (at, id, w = S.w) => "#" + [w, at === "home" ? "" : at, id || ""].filter(Boolean).join("-");
const go = (at, id, w) => { const h = href(at, id, w); if (location.hash !== h) location.hash = h; };
const poolOf = (w) => C.filter((c) => c.w === w), SHOT = (c) => c.vs === "shot", ZERO = (c) => c.a === 0;
const pick = (n) => { const x = $("#say"); x.textContent = n; x.classList.remove("on"); void x.offsetWidth; x.classList.add("on"); };

/* ---------- pages */
const PAGE = {
  home() {
    const [a, b, c] = TRIO[S.w].map((i) => BY[i]), w = P.W[S.w];
    viewEl.innerHTML = `<section class="sign"><h1 lang="${LN(w.bar)}">${w.bar}</h1><p>${SAY[S.w]}</p></section>
    <section class="pour"><h2 lang="${LN(a.n)}">${DN(a.n)}</h2><p>${short(a)}</p><div class="acts"><a class="go" href="${href("icki", a.i)}">İçkiye yaklaş</a></div>
    <nav class="ways" aria-label="Bölümler"><a href="${href("vitrin")}">Vitrin<small>274 içki</small></a><a href="${href("atolye")}">Atölye<small>kendi içkin</small></a></nav></section>
    <nav class="side" aria-label="Mekânlar arasında geç"><button data-step="-1" aria-label="Önceki mekân">‹</button><button data-step="1" aria-label="Sonraki mekân">›</button></nav>`;
    if (wide()) look(.7, .8, 1.08, 1); else look(.5, .64, 1.06, 1);
    sprite("d", a.i, { href: 1 }); const q = wide() ? 1 : .78; sprite("d", b.i, { x: -.98 * q, y: Math.min(1.7, DEEP[S.w] - .4), b: .72, s: .95, href: 1 }); sprite("d", c.i, { x: 1.0 * q, y: Math.min(2.1, DEEP[S.w]), b: .66, s: .95, href: 1 });
  },
  icki() {
    const c = BY[S.id]; if (!c) return go("vitrin"); const home = c.w !== "all" && c.w !== S.w; let z = 0;
    const sib = C.filter((x) => x.i !== c.i).map((x) => [x, x.p.filter((p) => c.p.some((q) => q[0] === p[0])).length * 2 / (x.p.length + c.p.length) + (x.r === c.r ? .12 : 0) + (x.vs === c.vs ? .03 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 6).map((x) => x[0]);
    const list = S.list?.includes(c.i) ? S.list : C.filter((x) => x.w === c.w).map((x) => x.i), k = list.indexOf(c.i), nx = list[(k + 1) % list.length], pv = list.at(k - 1);
    viewEl.innerHTML = `<div class="page"><div class="gap"></div><article>
      <div class="top"><h1 lang="${LN(c.n)}">${DN(c.n)}</h1><p class="meta"></p></div>
      <div class="acts"><button class="go" id="make">Birlikte yapalım</button>${c.z ? `<button class="quiet" id="zero" aria-pressed="false">Alkolsüz hâli</button>` : ""}</div>
      <ol class="ing"></ol><p class="story">${c.s || ""}</p>
      <h2>Yapılışı</h2><ol class="steps">${c.st.map((t) => `<li>${t}</li>`).join("")}</ol><p class="orn">Süs: ${P.G[c.g] || "yok"}</p>
      <h2>Tadı</h2><div class="taste"></div>
      ${home ? `<a class="own" href="${href("icki", c.i, c.w)}"><span>${P.W[c.w].bar} imzası</span>Kendi mekânında gör</a>` : ""}
      <h2>Yakın akrabaları</h2><div class="rail">${sib.map(tile).join("")}</div>
      <nav class="turn"><a href="${href("icki", pv)}">‹ <span lang="${LN(BY[pv].n)}">${BY[pv].n}</span></a><a href="${href("icki", nx)}"><span lang="${LN(BY[nx].n)}">${BY[nx].n}</span> ›</a></nav>
    </article></div>`;
    const fit = Math.min(1, (wide() ? 1.3 : .98) / (M.d[c.i]?.[0] || 1)), glass = sprite("d", c.i, { s: fit }) || {}, H = M.d[c.i]?.[4] || 1.4; const K = wide() ? clamp(1.62 / H, 1, 1.12) : clamp(1.5 / H, 1, 1.12); look(wide() ? .735 : .5, wide() ? .82 : .54, K, 1);
    let line = []; const draw = () => {
      const p = z ? c.z : c.p; $(".meta").innerHTML = [c.or, "%" + (z ? tr(c.za) : c.a) + " alkol", c.v + " ml", c.gl].filter(Boolean).map((x) => `<span>${x}</span>`).join("");
      $(".ing").innerHTML = p.map(([i, ml], n) => `<li><button data-n="${n}" aria-pressed="false"><span class="bt${(M.b[i]?.[1] || 0) / (M.b[i]?.[0] || 1) > 1.7 ? "" : " lo"}"><img data-u="b/${i}" alt="" loading="lazy" onerror="this.remove()"></span><span class="nm">${ING[i].n}<small>${ING[i].o || ""}</small></span><span class="ml">${amt(ml, i)}</span></button></li>`).join("");
      line.forEach((s) => { s.o = 0; s.gone = 1; setTimeout(() => s.e.remove(), 400); }); sprites = sprites.filter((s) => !line.includes(s)); line = backrow(p.map((x) => x[0]));
      $(".taste").innerHTML = radar(z ? window.analyse(p, c.m).pr : c.pr);
    }; draw();
    const zb = $("#zero"); if (zb) zb.onclick = () => { z ^= 1; zb.setAttribute("aria-pressed", String(!!z)); draw(); };
    const forward = (n) => { line.forEach((s, i) => { const on = i === n && !s.on; s.on = on; Object.assign(s, on ? { x: s.x0 < 0 ? -(wide() ? .95 : .72) : (wide() ? .95 : .72), y: -.1, s: wide() ? .72 : .64, b: 1, z: 104 } : { x: s.x0, y: s.y0, s: s.s0, b: s.b0, z: null }); }); $$(".ing button").forEach((b, i) => b.setAttribute("aria-pressed", String(!!line[i]?.on))); if (line[n]?.on) pick(ING[line[n].id].n); };
    $(".ing").onclick = (e) => { const b = e.target.closest("button"); if (b) forward(+b.dataset.n); }; S.tap = (s) => { const n = line.indexOf(s); if (n >= 0) forward(n); };
    $("#make").onclick = () => make(c, z, glass, line);
    const pg = $(".page"); pg.onscroll = () => { const y = pg.scrollTop; room.classList.toggle("down", y > (wide() ? 60 : 330)); if (!wide()) { scene.style.transform = `translate3d(0,${-Math.min(y * .3, 240)}px,0)`; to.L = clamp(1 - y / 900, .3, 1); } };
  },
  vitrin() {
    look(wide() ? .5 : .5, .7, 1, .34); const sec = [[P.W[S.w].bar, poolOf(S.w)], ["Klasikler", C.filter((c) => c.w === "all" && !SHOT(c) && !ZERO(c) && !c.se)], ["Yılbaşı", C.filter((c) => c.se)], ["Alkolsüz", C.filter((c) => c.w === "all" && ZERO(c) && !SHOT(c) && !c.se)], ["Shotlar", C.filter(SHOT)], ...IDS.filter((w) => w !== S.w).map((w) => [P.W[w].bar, poolOf(w), w])];
    viewEl.innerHTML = `<div class="page vit"><div class="find"><h1>Vitrin</h1><input type="search" placeholder="İçki, malzeme ya da mekân ara" aria-label="Vitrinde ara" autocomplete="off"><p class="cnt" role="status"></p></div><div class="secs"></div></div>`;
    const box = $(".secs"), idx = C.map((c) => [c, fold([c.n, c.p.map((p) => ING[p[0]].n).join(" "), P.W[c.w]?.name || "klasik", P.W[c.w]?.bar || "", ZERO(c) ? "alkolsuz" : "", SHOT(c) ? "shot" : ""].join(" "))]), inp = $("input", viewEl);
    const put = (q) => { const f = fold(q).trim().split(/\s+/).filter(Boolean); let s = sec; if (f.length) { const r = idx.filter((x) => f.every((k) => x[1].includes(k))).map((x) => x[0]).sort((a, b) => fold(b.n).startsWith(f[0]) - fold(a.n).startsWith(f[0])); s = [["", r]]; $(".cnt").textContent = r.length ? r.length + " içki" : "Bununla içki yok. Atölyede sen yap."; } else $(".cnt").textContent = ""; S.list = s.flatMap((x) => x[1].map((c) => c.i)); box.innerHTML = s.filter((x) => x[1].length).map(([n, l]) => `<section>${n ? `<h2 lang="${LN(n)}">${DN(n)}<small>${l.length}</small></h2>` : ""}<div class="rack">${l.map(tile).join("")}</div></section>`).join(""); };
    inp.value = S.q || ""; put(inp.value); inp.oninput = () => { S.q = inp.value; put(inp.value); $(".page").scrollTop = 0; }; const pg = $(".page"); if (S.top) pg.scrollTop = S.top; pg.onscroll = () => { S.top = pg.scrollTop; room.classList.toggle("down", S.top > 20); };
  },
  atolye() { lab(); },
};
function tile(c) { const m = M.d[c.i], u = wide() ? 92 : 78, k = Math.min(1, 132 / ((m?.[1] || 1) * u)); return `<a class="tile" href="${href("icki", c.i)}"><span class="gl">${m ? `<img data-u="t/${c.i}" alt="" loading="lazy" style="width:${(m[0] * u * k).toFixed(1)}px;aspect-ratio:${m[0]}/${m[1]}">` : ""}</span><b lang="${LN(c.n)}">${esc(c.n)}</b></a>`; }
// the drink's bottles, standing back on the bar on both sides of the glass
function backrow(ids) {
  const u = [...new Set(ids)].filter((i) => M.b[i]), n = u.length, L = Math.ceil(n / 2), sp = wide() ? 1 : .86, half = Math.max(1, L - 1); const max = wide() ? 2.05 : 1.42, min = wide() ? .66 : .6;
  const out = ids.map(() => null); u.forEach((id, k) => { const side = k % 2 ? 1 : -1, j = Math.floor(k / 2), x = wide() ? (n < 5 ? [.74, -.74, 1.2, -1.02] : [.62, -.62, 1.28, -1.02, .96, -.82, 1.5, -.3, .34, 1.1])[k % 10] : side * (L === 1 ? .95 : min + (max - min) * j / half) * sp, y = DEEP[S.w] - (j % 2 ? 0 : .85), s = { x, y, s: .74, b: .74 - (j % 2) * .12 }; const q = sprite("b", id, s); Object.assign(q, { x0: s.x, y0: s.y, s0: s.s, b0: s.b }); out[ids.indexOf(id)] = q; }); return out.map((q) => q || { x: 0, id: "", n: {}, e: document.createElement("i") });
}
function radar(p) {
  const K = [["sweet", "tatlı"], ["sour", "ekşi"], ["fresh", "ferah"], ["aromatic", "aromatik"], ["strong", "sert"], ["bitter", "acı"]], pt = (i, r) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [150 + Math.cos(a) * r, 112 + Math.sin(a) * r].map((x) => x.toFixed(1)); };
  const mx = Math.max(3, ...K.map((k) => p[k[0]])); return `<svg viewBox="0 0 300 226" role="img" aria-label="${K.map((k) => k[1] + " " + tr((p[k[0]]).toFixed(1))).join(", ")}">${[1, .62, .28].map((r) => `<polygon points="${K.map((_, i) => pt(i, 78 * r)).join(" ")}" class="ax"/>`).join("")}<polygon class="sh" points="${K.map((k, i) => pt(i, 78 * Math.max(.05, p[k[0]] / mx))).join(" ")}"/>${K.map((k, i) => { const [x, y] = pt(i, 96); return `<text x="${x}" y="${+y + 5}" text-anchor="middle">${k[1]}</text>`; }).join("")}</svg>`;
}

/* ---------- pouring: a bottle leans over the glass, a thread of the drink falls, the glass fills */
const fx = $("#fx"), fxp = $("#fx path");
function mouth(s) { const a = s.n.r * Math.PI / 180, h = s.h * (s.m[3] - (s.m[4] || 0)) * s.ppu / BASE; return [s.X + Math.sin(a) * h, s.Y - s.n.lift - Math.cos(a) * h]; }
function stream(b, g, on, thin) { if (!on) { fx.classList.remove("on"); return; } const [x, y] = mouth(b), lv = live.lv || 0, p = live.m.p, r = p[Math.min(40, Math.round(lv * 40))] || p[0], X = g.X + (b.x < g.x ? -1 : 1) * r[1] * 640 / 320 * g.ppu * .22, Y = g.Y + (r[0] - M.l.foot[1]) * 2.9 * g.ppu; const o = room.getBoundingClientRect(); fxp.setAttribute("d", `M${x} ${y}Q${X + (x - X) * .25} ${y + 4} ${X} ${y + Math.max(24, (Y - y) * .35)}L${X} ${Y}`); fxp.style.stroke = ING[b.id].c; fxp.style.strokeWidth = thin ? 2.2 : 4.2; fxp.style.strokeDasharray = thin ? "5 15" : "none"; fx.classList.add("on"); }
// put the bottle in the air beside the glass
const raise = (b, g) => { const side = b.x < g.x || (b.x === g.x) ? -1 : 1, H = (live.m.H || 1.2); b.side = side; Object.assign(b, { x: side * (b.id && M.b[b.id][3] * M.b[b.id][1] * .9 * (b.air || .62) * .9 + .1), y: -.05, r: -side * 0, lift: 0, z: side < 0 ? 104 : 104, b: 1, s: b.air || .62 }); b.rim = H; };
async function pour(b, g, ml, step, held) {
  raise(b, g); const mb = M.b[b.id], len = mb[1] * (mb[3] - mb[4]) * b.s, pi = $$("img", b.e); pi.forEach((i) => (i.style.clipPath = `inset(${mb[4] * 100}% 0 0)`)); await wait(260); b.r = -b.side * 78; b.x = b.side * (len * .97 + .02); b.lift = (b.rim + .12 - len * .12) * g.ppu; await wait(480);
  const thin = !held && ml > 0 && ml <= 4, rate = thin ? 3 : 34; let got = 0, t0 = performance.now();
  if (ml > 0 && ING[b.id]) await new Promise((ok) => { const f = (t) => { const dt = Math.min(.05, (t - t0) / 1000); t0 = t; const n = calm && !held ? ml : dt * rate, add = Math.min(n, (held ? 300 : ml) - got); got += add; step(add); live.nudge((Math.random() - .5) * .05); stream(b, g, true, thin); if ((held && !held()) || (!held && got >= ml - .001) || got >= 300) { stream(b, g, false); return ok(); } requestAnimationFrame(f); }; requestAnimationFrame(f); });
  b.r = 0; b.lift = 0; live?.nudge(.25 * -b.side); await wait(280); pi.forEach((i) => (i.style.clipPath = "")); return got;
}

/* ---------- "Birlikte yapalım" */
const FIRST = (c) => (c.st[1]?.startsWith("Malzemeleri") ? 2 : 1), IN = (c) => ["build", "swizzle", "layer"].includes(c.m);
async function make(c, z, glass, line) {
  if (S.busyMake) return; S.busyMake = true; const parts = z ? c.z : c.p, mixG = IN(c) ? c.vs : "beaker", page = $(".page"); page.scrollTop = 0; scene.style.transform = ""; page.classList.add("off"); page.inert = true;
  const cvs = document.createElement("canvas"); const L = sprite("live", "live", { y: 0 }); L.e.append(cvs); live = new window.Glass(cvs); let ok = live.ok && (await live.vessel(mixG)); glass.o = 0; const clear = ok && live.m.clear;
  live.op = 0; const vessel = IN(c) ? c.gl : c.m === "blend" ? "Blender haznesi" : c.m === "stir" ? "Karıştırma bardağı" : "Çalkalayıcının cam yarısı"; const sheet = document.createElement("section"); sheet.className = "make"; sheet.setAttribute("aria-label", c.n + " yapımı"); viewEl.append(sheet); room.classList.add("making"); look(wide() ? .72 : .5, wide() ? .82 : .6, wide() ? 1.12 : 1.02, 1);
  const done = []; let k = 0, busy = false, end = false; const iceIn = IN(c) && c.m !== "layer" && c.ic !== "none"; if (iceIn) live.setIce(c.ic);
  const mix = () => { if (!done.length) return; if (c.m === "layer") { live.bands = done.filter((p) => p[1] > 3).map((p) => [ING[p[0]].c, p[1]]); return; } const a = window.analyse(done, c.m); if (a) { live.liquid(a.col, a.op); live.fiz = a.fiz ? 1 : 0; } };
  const close = () => { if (end) return; end = true; S.busyMake = false; room.classList.remove("making"); sheet.remove(); L.o = 0; L.gone = 1; setTimeout(() => { L.e.remove(); if (live?.cv === cvs) live = null; sprites = sprites.filter((s) => s !== L); }, 420); glass.o = 1; stream(0, 0, false); if (S.id === c.i && S.at === "icki") { page.inert = false; page.classList.remove("off"); line.forEach((s) => s.x0 !== undefined && Object.assign(s, { x: s.x0, y: s.y0, s: s.s0, b: s.b0, r: 0, lift: 0, z: null, on: false })); look(wide() ? .72 : .5, wide() ? .82 : .54, wide() ? 1.2 : 1.08, 1); $("#make")?.focus({ preventScroll: true }); } };
  S.close = close; const rest = c.st.slice(FIRST(c)), N = parts.length + rest.length;
  const back = (b) => b?.x0 !== undefined && Object.assign(b, { x: b.x0, y: b.y0, s: b.s0, b: .5, r: 0, lift: 0, z: null });
  const paint = () => {
    const dots = Array.from({ length: N }, (_, i) => `<i class="${i < k ? "ok" : i === k ? "nw" : ""}"></i>`).join("");
    if (k < parts.length) { const [i, ml] = parts[k], b = line[k]; if (b?.x0 !== undefined) { b.air = wide() ? .7 : .62; b.x = b.x0; Object.assign(b, { x: (b.x0 < 0 ? -1 : 1) * (wide() ? 1.05 : .78), y: -.05, s: b.air, b: 1, z: 104 }); } sheet.innerHTML = `<div class="dots">${dots}</div><p class="ves">${k ? "" : vessel}</p><h2>${ml > 0 ? `<span class="big">${tr(ml)}<small>${drip(i, ml) ? "damla" : "ml"}</small></span>` : ""}${DN(ING[i].n)}</h2><p>${k === 0 && !IN(c) ? "Hepsi önce burada buluşacak." : ING[i].o || ""}</p><div class="acts"><button class="go">${ml > 0 ? "Dök" : "Ekle"}</button><button class="quiet x2">Bırak</button></div>`; }
    else if (k < N) sheet.innerHTML = `<div class="dots">${dots}</div><p class="ves"></p><h2 class="txt">${rest[k - parts.length]}</h2><div class="acts"><button class="go">${/çalkala/i.test(rest[k - parts.length]) ? "Çalkala" : /karıştır/i.test(rest[k - parts.length]) ? "Karıştır" : k === N - 1 ? "Bitir" : "Yaptım"}</button><button class="quiet x2">Bırak</button></div>`;
    else sheet.innerHTML = `<div class="dots">${dots}</div><p class="ves">Süs: ${P.G[c.g] || "yok"}</p><h2>Afiyet olsun</h2><p>${esc(c.n)} hazır, %${z ? tr(c.za) : c.a} alkol.</p><div class="acts"><button class="go x2">Tarife dön</button></div>`;
    $$(".x2", sheet).forEach((b) => (b.onclick = close)); const g = $(".go:not(.x2)", sheet); if (g) { g.onclick = act; g.focus({ preventScroll: true }); }
  };
  const act = async () => {
    if (busy || end) return; busy = true; $(".go", sheet).disabled = true;
    if (k < parts.length) { const [i, ml] = parts[k], b = line[k], mine = [i, 0]; done.push(mine); if (ml > 0 && b?.x0 !== undefined && ok) { await pour(b, L, ml, (d) => { mine[1] += d; live.vol += d * (clear ? 1 : 1); mix(); }); mine[1] = ml; } else await wait(500); back(b); }
    else { const s = rest[k - parts.length]; if (/çalkala|karıştır|çek/i.test(s)) { const hard = /çalkala|çek/i.test(s); if (!IN(c) && !live.iceN) { live.setIce("cube", 2); await wait(300); } const t0 = performance.now(), T = calm ? 100 : hard ? 1900 : 1700; await new Promise((o) => { const f = (t) => { const e = (t - t0) / 1000; if (e * 1000 > T || end) { L.r = 0; L.lift = 0; L.x = 0; return o(); } if (hard) { L.lift = 26 + Math.sin(e * 21) * 24; L.r = Math.sin(e * 21 + 1) * 7; live.nudge(Math.sin(e * 21) * .5); } else { live.nudge(Math.cos(e * 7.5) * .16); L.x = Math.sin(e * 7.5) * .012; } requestAnimationFrame(f); }; requestAnimationFrame(f); }); }
      if (k === N - 1) { L.o = 0; glass.o = 1; now.g = -.6; look(to.sx, to.sy, to.K + .06, 1); } else await wait(250); }
    busy = false; if (end) return; k++; paint();
  };
  paint();
}

/* ---------- the atelier */
const CATS = [["spirit", "Damıtık"], ["liqueur", "Likör"], ["wine", "Şarap"], ["citrus", "Narenciye"], ["syrup", "Şurup"], ["bitters", "Bitter"], ["mixer", "Tamamlayıcı"], ["other", "Diğer"], ["zero", "Alkolsüz"]];
const VES = [["coupe", "Kup"], ["nicknora", "Nick ve Nora"], ["martini", "Martini"], ["rocks", "Kısa bardak"], ["highball", "Uzun bardak"], ["flute", "Flüt"], ["wine", "Şarap kadehi"], ["shot", "Shot"], ["orb", "Küre"], ["istikan", "İstikan"], ["raki", "Rakı bardağı"], ["beaker", "Beher"], ["flask", "Balon"], ["ryumka", "Ryumka"], ["iceglass", "Buz bardak"], ["toddy", "Kulplu cam"]];
const OWN = { maison: "nicknora", anatolia: "istikan", cosmos: "orb", jazz: "coupe", sakura: "rocks", alchemist: "beaker", tiki: "highball", boreal: "ryumka", riviera: "wine" };
const ICES = [["none", "Buzsuz"], ["cube", "Küp"], ["sphere", "Küre"], ["collins", "Uzun"], ["crushed", "Kırık"]];
const USES = {}; for (const c of C) for (const p of c.p) USES[p[0]] = (USES[p[0]] || 0) + 1;
const L0 = { parts: [], ves: null, ice: "none", g: "none", cat: "spirit" };
async function lab() {
  const st = (S.lab ||= structuredClone(L0)); st.ves ||= OWN[S.w]; if (S.at !== "atolye") return; let hold = false, cur = null, busy = false, panel = "";
  viewEl.innerHTML = `<div class="lab"><h1>${DN(LAB[S.w])}</h1><div class="cats" role="tablist"></div><div class="shelf"><div class="row"></div></div><section class="desk"><p class="read" role="status"></p><ul class="mix"></ul><div class="tray" hidden></div><div class="tools"><button data-p="ves">Bardak</button><button data-p="ice">Buz</button><button data-p="g">Süs</button></div><div class="acts"><button class="go" id="pour">Önce bir şişe indir</button><button class="quiet" id="fin" hidden>Adını koy</button></div></section></div>`;
  { const h = $(".lab h1"), fit = () => { h.style.fontSize = ""; const q = h.clientWidth / h.scrollWidth; if (q < 1) h.style.fontSize = Math.floor(parseFloat(getComputedStyle(h).fontSize) * q * .98 * 10) / 10 + "px"; }; fit(); document.fonts?.ready.then(fit); }
  look(wide() ? .66 : .5, wide() ? .87 : innerHeight < 740 ? .635 : .685, 1.0, .86);
  const cvs = document.createElement("canvas"), G = sprite("live", "live", { y: 0, s: wide() ? .95 : innerHeight < 740 ? .6 : .8 }); G.e.append(cvs); live = new window.Glass(cvs); const orn = document.createElement("img"); orn.className = "orn"; orn.alt = ""; G.e.append(orn);
  const me = live, tot = () => st.parts.reduce((s, p) => s + p[1], 0), M_ = () => (st.parts.some((p) => ING[p[0]].k === "citrus" || ING[p[0]].k === "syrup") ? "shake" : "stir");
  const dress = async () => { await me.vessel(st.ves); if (live !== me) return; me.setIce(st.ice); me.vol = tot(); tint(1); garn(); };
  const garn = () => { orn.hidden = st.g === "none" || !me.m; if (orn.hidden) return; const m = M.l.g[st.g], rim = me.m.rim, fl = ["cherry", "coffee-beans", "rose-petal", "cherry-blossom", "star-anise", "sumac", "nutmeg", "pistachio", "pomegranate", "lingonberry"].includes(st.g); orn.dataset.u = `l/g-${st.g}`; const w = 2 * BASE, lvl = me.m.p[Math.round((fl ? Math.max(.12, me.lv || 0) : 1) * 40)], x = rim[0] * w + (fl ? 0 : (me.m.p[40][1] * 2 - .44) * BASE), y = lvl[0] * 2.9 * BASE; orn.style.cssText = `width:${w}px;left:${x - m.o[0] * w}px;top:${y - m.o[1] * 1.74 * BASE + (/twist/.test(st.g) ? .1 * BASE : 0)}px`; };
  const tint = (now_) => { const a = window.analyse(st.parts, M_()); if (a) { me.liquid(a.col, a.op, now_); me.fiz = a.fiz ? 1 : 0; me.foam = st.parts.some((p) => ["egg-white", "aquafaba"].includes(p[0])) ? 1 : 0; } return a; };
  const FEEL = (a) => { const s = []; if (a.tip) s.push(a.tip[0] === "lemon" ? "Şeker önde" : "Ekşi önde"); else if (a.style === "sour") s.push("Dengeli"); else if (a.style === "spirit") s.push(a.b > .5 ? "Tatlı ve sert" : "Kuru ve sert"); else s.push(a.b > .4 ? "Tatlı ve uzun" : "Hafif ve uzun"); s.push("%" + Math.round(a.abv * 100) + " alkol", Math.round(a.vol) + " ml"); return s; };
  const read = () => {
    const a = tint(), r = $(".read"); if (!r) return; r.innerHTML = a ? FEEL(a).map((x) => `<span>${x}</span>`).join("") + (a.tip ? `<button id="fix">${ING[a.tip[0]].n} ekle, ${a.tip[1]} ml</button>` : "") : "<span>Raftan bir şişe seç, bardağa istediğin kadar dök.</span>";
    $(".mix").innerHTML = st.parts.map(([i, ml], n) => `<li><i style="background:${ING[i].c}"></i>${ING[i].n.replace(/ \(.*\)/, "")} <b>${ml ? say(i, ml) : ""}</b><button data-n="${n}" aria-label="${ING[i].n} çıkar"></button></li>`).join(""); $("#fin").hidden = st.parts.length < 2; const fb = $("#fix"); if (fb) fb.onclick = () => drop(a.tip[0], a.tip[1]); setTimeout(garn, 260);
  };
  const add = (i, ml) => { const p = st.parts.find((q) => q[0] === i); if (p) p[1] += ml; else st.parts.push([i, ml]); };
  const shelf = () => { const r = $(".row"); $(".cats").innerHTML = CATS.map(([k, n]) => `<button role="tab" data-k="${k}" aria-selected="${k === st.cat}">${n}</button>`).join(""); const u = Object.keys(ING).filter((i) => (st.cat === "zero" ? ING[i].z : ING[i].k === st.cat && !ING[i].z) && M.b[i]).sort((a, b) => (USES[b] || 0) - (USES[a] || 0)), px = wide() ? 62 : 50; r.innerHTML = u.map((i) => { const m = M.b[i]; return `<button data-i="${i}" aria-label="${ING[i].n}"><img data-u="b/${i}" alt="" loading="lazy" style="width:${(m[0] * px).toFixed(0)}px;aspect-ratio:${m[0]}/${m[1]}"><span>${ING[i].n.replace(/ \(.*\)/, "")}</span></button>`; }).join(""); r.parentNode.scrollLeft = 0; };
  const take = (i) => { if (cur?.id === i) return; const old = cur; if (old) { old.y = 3; old.o = 0; old.gone = 1; setTimeout(() => { old.e.remove(); sprites = sprites.filter((s) => s !== old); }, 400); } const ss = Math.min(.6, 1.36 / (M.b[i]?.[1] || 1)) * (!wide() && innerHeight < 740 ? .72 : 1); cur = i ? sprite("b", i, { x: -(wide() ? 1.15 : .72), y: -.05, s: ss, z: 104 }) : null; if (cur) { cur.air = ss; cur.n.lift = 260; } $$(".row button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.i === i))); const b = $("#pour"), herb = i && ["mint", "basil"].includes(i); b.textContent = !i ? "Önce bir şişe indir" : herb ? "Bir tutam ekle" : ING[i].k === "bitters" ? "Dokun: bir damla" : "Basılı tut ve dök"; b.disabled = !i; };
  const full = () => me.m && me.vol >= me.m.p[39][3] - me.push() - 2;
  const start = async () => { if (busy || !cur) return; if (full()) return pick("Bardak doldu. Daha büyük bir bardak seç."); busy = true; const b = cur, i = b.id, herb = ["mint", "basil"].includes(i), bit = ING[i].k === "bitters"; if (herb) { if (!st.parts.some((p) => p[0] === i)) st.parts.push([i, 0]); read(); busy = false; hold = false; return pick(ING[i].n + " eklendi"); }
    let had = st.parts.find((p) => p[0] === i)?.[1] || 0; const lab_ = $("#pour"); const flow = (d) => { add(i, d); me.vol += d; tint(); if (full()) hold = false; const n = st.parts.find((p) => p[0] === i)[1]; lab_.textContent = say(i, Math.max(1, Math.round(n))); };
    room.classList.add("flow"); if (bit) await pour(b, G, 1, flow); else await pour(b, G, 1, flow, () => hold); room.classList.remove("flow"); const p = st.parts.find((q) => q[0] === i); if (p && !bit) { const s = Math.max(had + 5, Math.round(p[1] / 5) * 5); p[1] = s; } if (p && bit) p[1] = Math.round(p[1]); me.vol = tot(); b.x = -(wide() ? 1.15 : .74); b.y = -.05; busy = false; if (lab_.isConnected) lab_.textContent = bit ? "Dokun: bir damla" : "Basılı tut ve dök"; read(); };
  const drop = async (i, ml) => { if (busy) return; take(i); busy = true; room.classList.add("flow"); await wait(350); await pour(cur, G, ml, (d) => { add(i, d); me.vol += d; tint(); }); const p = st.parts.find((q) => q[0] === i); p[1] = Math.round(p[1]); room.classList.remove("flow"); me.vol = tot(); cur.x = -(wide() ? 1.15 : .74); busy = false; read(); };
  const press = (e) => { e.preventDefault?.(); if (!cur) return; hold = true; start(); }, release = () => (hold = false);
  const pb = $("#pour"); pb.disabled = true; pb.onpointerdown = press; addEventListener("pointerup", release); addEventListener("pointercancel", release); pb.oncontextmenu = (e) => e.preventDefault(); pb.onkeydown = (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) press(e); }; pb.onkeyup = release;
  S.down = (s) => { if (s === cur) { press({}); return true; } };
  $(".cats").onclick = (e) => { const b = e.target.closest("button"); if (b) { st.cat = b.dataset.k; shelf(); } }; $(".row").onclick = (e) => { const b = e.target.closest("button"); if (b && !busy) take(b.dataset.i); };
  $(".mix").onclick = (e) => { const b = e.target.closest("button"); if (b && !busy) { st.parts.splice(+b.dataset.n, 1); me.vol = tot(); read(); } };
  const tray = () => { const t = $(".tray"); t.hidden = !panel; $(".desk").classList.toggle("open", !!panel); $$(".tools button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.p === panel))); if (!panel) return; const l = panel === "ves" ? VES.filter((x) => M.l.v[x[0]]).sort((a, b) => (b[0] === OWN[S.w]) - (a[0] === OWN[S.w])) : panel === "ice" ? ICES : [["none", "Süssüz"], ...Object.keys(M.l.g).map((k) => [k, P.G[k]])]; t.innerHTML = l.map(([k, n]) => `<button data-k="${k}" aria-pressed="${st[panel] === k}">${k === "none" ? '<i class="no"></i>' : `<i data-u="l/${panel === "ves" ? k + "-shell" : (panel === "ice" ? "i-" : "g-") + k}" class="${panel}"></i>`}<span>${n}</span></button>`).join(""); };
  $(".tools").onclick = (e) => { const b = e.target.closest("button"); if (b) { panel = panel === b.dataset.p ? "" : b.dataset.p; tray(); } }; $(".tray").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; st[panel] = b.dataset.k; if (panel === "g") garn(); else if (panel === "ice") { me.setIce(st.ice); me.nudge(.4); } else dress().then(read); tray(); };
  $("#fin").onclick = () => finish(st, tint());
  shelf(); await dress(); if (S.at === "atolye" && live === me) read();
}
function finish(st, a) {
  const W1 = { maison: ["Gece", "Kadife", "Altın", "Siyah"], anatolia: ["Kervan", "Bakır", "Bağ", "Han"], cosmos: ["Kuyruklu", "Sessiz", "Uzak", "Mor"], jazz: ["Kaçak", "Mavi", "Arka Kapı", "Son"], sakura: ["Yağmur", "İpek", "Bahar", "Ay"], alchemist: ["Yeşil", "Gizli", "Yedinci", "Ağır"], tiki: ["Batık", "Alev", "Ada", "Kayıp"], boreal: ["Kuzey", "Buzul", "Kar", "Aurora"], riviera: ["Mahzen", "Keten", "Liman", "Zeytin"] }[S.w], W2 = a.style === "sour" ? ["Limanı", "Sabahı", "Yemini"] : a.style === "spirit" ? ["Saati", "Mektubu", "Sırrı"] : ["Rüzgârı", "Bahçesi", "Yolu"], h = st.parts.reduce((x, p) => x + p[0].length * 7 + Math.round(p[1]), 0), name = W1[h % 4] + " " + W2[h % 3];
  const near = C.map((c) => { const all = new Set([...c.p.map((p) => p[0]), ...st.parts.map((p) => p[0])]), t1 = c.p.reduce((x, p) => x + p[1], 0), t2 = a.vol; let d = 0; for (const i of all) d += Math.abs((c.p.find((p) => p[0] === i)?.[1] || 0) / t1 - (st.parts.find((p) => p[0] === i)?.[1] || 0) / t2); return [c, d]; }).sort((x, y) => x[1] - y[1])[0];
  const d = document.createElement("div"); d.className = "card"; d.innerHTML = `<div class="paper"><button class="x" aria-label="Kapat"></button><label>İçkinin adı<input value="${name}" maxlength="40"></label><ol>${st.parts.map(([i, ml]) => `<li><span>${ING[i].n}</span><b>${say(i, ml)}</b></li>`).join("")}</ol><p>${a.style === "sour" ? "Buzla sertçe çalkala, süz." : a.fiz ? "Buzlu bardakta bir kez karıştır." : "Buzla otuz saniye karıştır, süz."} ${st.g !== "none" ? "Süsü: " + P.G[st.g] + "." : ""}</p><p>Seyrelince ${Math.round(a.fin)} ml, %${Math.round(a.abv * 100)} alkol.</p>${near[1] < 1.1 ? `<a href="${href("icki", near[0].i)}">${near[1] < .12 ? "Bu, bildiğimiz" : "En yakın akrabası:"} <b lang="${LN(near[0].n)}">${near[0].n}</b></a>` : `<p>Vitrinde buna benzeyen yok. Bu tarif senin.</p>`}<button class="go again">Yeniden başla</button></div>`;
  viewEl.append(d); $(".x", d).onclick = () => d.remove(); S.close = () => d.remove(); d.onclick = (e) => { if (e.target === d) d.remove(); }; $(".again", d).onclick = () => { S.lab = null; route(true); }; $(".x", d).focus();
}

/* ---------- moving about */
function motes() {
  const m = $("#motes"), w = S.w, R = (a, b) => a + Math.random() * (b - a); m.innerHTML = ""; if (calm) return;
  if (w === "sakura") m.innerHTML = Array.from({ length: 6 }, () => `<svg class="mote" viewBox="0 0 20 20" style="left:${R(35, 100)}%;top:0;width:${R(9, 17)}px;--dx:${R(-46, -14)}vw;--ro:${R(300, 900)}deg;animation:fall ${R(11, 22)}s ${R(-20, 0)}s linear infinite"><path d="M10 1C15 4 18 10 12 18L10 16 8 18C2 10 5 4 10 1Z" fill="#eaa4b4" opacity=".9"/></svg>`).join("");
  if (w === "alchemist" || w === "jazz") m.innerHTML = Array.from({ length: 16 }, () => { const s = R(1.5, 3.4); return `<i class="mote" style="left:${R(0, 90)}%;top:${R(8, 62)}%;width:${s}px;height:${s}px;border-radius:50%;background:#ffe3b4;--o:${R(.2, .55)};--dx:${R(-60, 90)}px;--dy:${R(-70, 50)}px;animation:drift ${R(9, 19)}s ${R(-18, 0)}s ease-in-out infinite"></i>`; }).join("");
}
const parse = () => { const [w, at, ...rest] = decodeURIComponent(location.hash.slice(1)).split(/[-\/]/), id = rest.join("-") || undefined; return { w: IDS.includes(w) ? w : "maison", at: PAGE[at] ? at : "home", id }; };
let turn = 0;
async function route(force) {
  const n = parse(), my = ++turn, w = n.w !== S.w || !pic; if (!force && !w && n.at === S.at && n.id === S.id && viewEl.firstChild) return;
  S.close?.(); S.close = S.tap = S.down = null; S.busyMake = false; room.classList.remove("making", "flow", "down"); live = null; wipe(); room.classList.add("dark"); $("#was").hidden = true;
  if (w) { S.busy = true; to.L = 0; await wait(pic ? 360 : 0); } else await wait(170); if (my !== turn) return;
  Object.assign(S, n); room.dataset.w = document.documentElement.dataset.w = S.w; room.dataset.at = S.at; scene.style.transform = ""; if (w) motes(); if (S.at !== "vitrin" && S.at !== "icki") S.top = 0;
  const b = $("#lead"), h = S.at === "home"; $("#lead path").setAttribute("d", h ? "M4.5 20V9.5a7.5 7.5 0 0 1 15 0V20M2.5 20h19M12 20V9" : "M15 4.5 7.5 12l7.5 7.5"); $("span", b).textContent = h ? P.W[S.w].name : S.at === "icki" ? "Vitrin" : P.W[S.w].name; $("span", b).lang = LN($("span", b).textContent); $("#tail").textContent = h ? "Eski hâli" : S.at === "atolye" ? "Vitrin" : "Atölye"; $("#tail").setAttribute("aria-pressed", "false");
  document.title = "Garnish dokuz mekân"; if (!plate()) return; const s = showRoom(); if (w) { now.K = 1.12; } PAGE[S.at](); if (w) { await s; S.busy = false; to.L = S.light ?? 1; } await wait(60); if (my === turn) room.classList.remove("dark");
}
const step = (n) => { if (S.at === "home") go("home", "", IDS.at((IDS.indexOf(S.w) + n) % 9)); };
$("#lead").onclick = () => (S.busyMake ? S.close() : S.at === "home" ? $("#all").showModal() : S.at === "icki" ? go("vitrin") : go("home"));
$("#tail").onclick = (e) => { if (S.at !== "home") return go(S.at === "atolye" ? "vitrin" : "atolye"); const w = $("#was"), on = w.hidden; w.src = `s/${S.w}-${v()}-was.webp`; w.hidden = !on; e.currentTarget.setAttribute("aria-pressed", String(on)); };
const all = $("#all"); $(".grid").innerHTML = IDS.map((w) => `<button data-w="${w}"><img src="s/${w}-t.webp" alt="" loading="lazy"><span lang="${LN(P.W[w].bar)}">${P.W[w].bar}<small>${P.W[w].name}</small></span></button>`).join("");
$("#all .x").onclick = () => all.close(); $(".grid").onclick = (e) => { const b = e.target.closest("button"); if (b) { all.close(); go("home", "", b.dataset.w); } };
viewEl.addEventListener("click", (e) => { const s = e.target.closest("[data-step]"); if (s) step(+s.dataset.step); });
// a touch on the picture goes to what stands there
const hit = (x, y) => sprites.filter((s) => !s.gone && s.o > .5).sort((a, b) => (b.zz || 0) - (a.zz || 0)).find((s) => { const w = s.m[0] * s.ppu, h = s.m[1] * s.ppu, l = s.X - w * s.m[2], t = s.Y - h * s.m[3]; return x > l - 6 && x < l + w + 6 && y > t && y < t + h; });
const free = (e) => e.target === viewEl || e.target.matches(".page,.gap,.lab,.sign,.sign *") || !viewEl.contains(e.target);
let sx = null, sy = 0, moved = false;
room.addEventListener("pointerdown", (e) => { if (!e.isPrimary || e.target.closest("header")) return; sx = e.clientX; sy = e.clientY; moved = false; if (free(e) && S.down) { const s = hit(e.clientX, e.clientY); if (s) S.down(s); } });
addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { to.x = (e.clientX / innerWidth - .5) * 2; to.y = (e.clientY / innerHeight - .5) * 2; if (S.at !== "vitrin") viewEl.style.cursor = free(e) && hit(e.clientX, e.clientY)?.kind !== "live" && hit(e.clientX, e.clientY) ? "pointer" : ""; } if (sx !== null) { const dx = e.clientX - sx; if (Math.abs(dx) > 12 || Math.abs(e.clientY - sy) > 12) moved = true; if (S.at === "home") drag = clamp(dx / 70, -2, 2); } });
const up = (e) => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; const rel = () => { drag *= .82; if (Math.abs(drag) > .01) requestAnimationFrame(rel); else drag = 0; }; rel(); if (e.type === "pointerup" && S.at === "home" && Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1); };
addEventListener("pointerup", up); addEventListener("pointercancel", up);
room.addEventListener("click", (e) => { if (moved || !free(e) || e.target.closest("header")) return; const s = hit(e.clientX, e.clientY); if (!s) return; if (S.at === "home") go("icki", s.id); else S.tap?.(s); });
addEventListener("keydown", (e) => { if (all.open || e.target.matches("input")) return; if (e.key === "Escape") S.close?.(); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
addEventListener("hashchange", () => route()); wideQ.addEventListener("change", () => { pic = null; route(true); });
window.__S = S; window.__sp = () => sprites;
// a new version of the page reloads it: the drink on the bar stays as it was
const boot = (d) => { if (Array.isArray(d?.lab?.parts)) S.lab = d.lab; route(true); }, hot = window.claude?.hot;
hot?.snapshot?.(() => ({ lab: S.lab ? JSON.parse(JSON.stringify(S.lab)) : null })); if (hot?.ready) hot.ready(boot); else boot(hot?.data); requestAnimationFrame(frame);
}
