#!/usr/bin/env node
// Records what a page plays through Web Audio, as an MP3 a listener (Gemini) can hear.
//   node scripts/ear.cjs --world jazz [--page /] [--click ".music-btn"] [--seconds 12] [--out jazz.mp3]
// --page and --click record whatever a click there plays (a sound cue, the guide's timer).
// Needs a server on :3100 (or --base) and ffmpeg. Every AudioNode connected to a context's
// destination is also connected to a MediaStreamDestination that MediaRecorder records.
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const world = arg("world", "maison");
const base = arg("base", "http://localhost:3100");
const page = arg("page", "/");
const click = arg("click", ".music-btn");
const seconds = Number(arg("seconds", "12"));
const out = path.resolve(arg("out", `${world}.mp3`));
const lang = arg("lang", "tr");

const HOOK = () => {
  const taps = new WeakMap();
  const tap = (ctx) => {
    if (!taps.has(ctx)) {
      const dest = ctx.createMediaStreamDestination();
      taps.set(ctx, dest);
      (window.__earStreams ||= []).push(dest.stream);
    }
    return taps.get(ctx);
  };
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (target, ...rest) {
    const r = connect.call(this, target, ...rest);
    if (target instanceof AudioDestinationNode && !(this.context instanceof OfflineAudioContext)) connect.call(this, tap(this.context));
    return r;
  };
  window.__earRecord = (ms) => new Promise((resolve) => {
    const tracks = (window.__earStreams || []).flatMap((s) => s.getAudioTracks());
    if (!tracks.length) return resolve(null);
    const rec = new MediaRecorder(new MediaStream(tracks), { mimeType: "audio/webm" });
    const parts = [];
    rec.ondataavailable = (e) => parts.push(e.data);
    rec.onstop = async () => {
      const buf = new Uint8Array(await new Blob(parts).arrayBuffer());
      let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      resolve(btoa(s));
    };
    rec.start(); setTimeout(() => rec.stop(), ms);
  });
};

(async () => {
  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const host = new URL(base).hostname;
  await ctx.addCookies([{ name: "garnish", value: `${world}.noir.${lang}.0`, domain: host, path: "/" }]);
  await ctx.addInitScript(() => {
    try { localStorage.setItem("garnish:music-source", "synth"); } catch {}
  });
  await ctx.addInitScript(HOOK);
  const p = await ctx.newPage();
  await p.goto(base + page, { waitUntil: "networkidle" });
  await p.locator(click).first().click();
  // The streams exist once a node reaches a destination: wait for the first one.
  await p.waitForFunction(() => (window.__earStreams || []).length > 0, null, { timeout: 8000 });
  const b64 = await p.evaluate((ms) => window.__earRecord(ms), seconds * 1000);
  await browser.close();
  if (!b64) { console.error("Nothing reached an audio destination."); process.exit(1); }
  const tmp = path.join(os.tmpdir(), `ear-${process.pid}.webm`);
  fs.writeFileSync(tmp, Buffer.from(b64, "base64"));
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", tmp, "-ac", "2", "-b:a", "128k", out]);
  fs.unlinkSync(tmp);
  const err = require("child_process").spawnSync("ffmpeg", ["-hide_banner", "-i", out, "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const mean = /mean_volume: (-?[\d.]+) dB/.exec(err)?.[1], peak = /max_volume: (-?[\d.]+) dB/.exec(err)?.[1];
  console.log(out);
  console.log(`mean ${mean} dB · peak ${peak} dB`);
})().catch((e) => { console.error(e.message); process.exit(1); });
