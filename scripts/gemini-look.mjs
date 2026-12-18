#!/usr/bin/env node
// Shows Gemini pictures and sounds (and any text file) and prints its answer.
//   node scripts/gemini-look.mjs "question" shot-390.png shot-1280.png jazz.mp3 [--model gemini-pro-latest]
// The gemini CLI's @file sends larger binary files broken (400 "Base64 decoding failed" above ~40 KB),
// so pictures and sounds go to the API directly. The key is read from GEMINI_API_KEY and only ever
// sent in the request header: never printed, never written.
import { readFileSync, statSync } from "node:fs";
import { extname, basename } from "node:path";
import { spawnSync } from "node:child_process";

// Node's fetch uses the sandbox's proxy only with NODE_USE_ENV_PROXY: start again with it.
if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, ["--no-warnings", ...process.argv.slice(1)], { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1" } });
  process.exit(r.status ?? 1);
}

const MIME = {
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif",
  ".mp3": "audio/mp3", ".wav": "audio/wav", ".ogg": "audio/ogg", ".flac": "audio/flac", ".m4a": "audio/aac", ".webm": "audio/webm",
  ".mp4": "video/mp4", ".pdf": "application/pdf",
};

const args = process.argv.slice(2);
let model = "gemini-flash-latest";
const mi = args.indexOf("--model");
if (mi >= 0) { model = args[mi + 1]; args.splice(mi, 2); }
const [question, ...files] = args;
if (!question) { console.error('usage: gemini-look.mjs "question" file…'); process.exit(2); }
if (!process.env.GEMINI_API_KEY) { console.error("GEMINI_API_KEY is not set."); process.exit(2); }

const parts = [];
let total = 0;
for (const f of files) {
  if (/(^|\/)\.env|\.pem$|\.key$/.test(f)) { console.error(`refusing to send ${f}`); process.exit(2); }
  const mime = MIME[extname(f).toLowerCase()];
  total += statSync(f).size;
  parts.push({ text: `File: ${basename(f)}` });
  parts.push(mime ? { inline_data: { mime_type: mime, data: readFileSync(f).toString("base64") } } : { text: readFileSync(f, "utf8") });
}
if (total > 18 * 1024 * 1024) { console.error("More than 18 MB: send fewer or smaller files."); process.exit(2); }
parts.push({ text: question });

const ask = async (m) => {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ role: "user", parts }] }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error?.message || `HTTP ${r.status}`), { status: r.status });
  return (d.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim() || `(no text; finish: ${d.candidates?.[0]?.finishReason})`;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tries = [model, model, "gemini-flash-lite-latest"];
for (let i = 0; i < tries.length; i++) {
  try {
    const text = await ask(tries[i]);
    console.log(text);
    console.error(`[${tries[i]}]`);
    process.exit(0);
  } catch (e) {
    const retry = e.status === 429 || e.status >= 500;
    console.error(`[${tries[i]}] ${e.message.slice(0, 200)}`);
    if (!retry || i === tries.length - 1) process.exit(1);
    await sleep(8000 * (i + 1));
  }
}
