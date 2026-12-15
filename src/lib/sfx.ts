/**
 * Transition sound effects, synthesised live with the Web Audio API (no files).
 * Each cue follows its world's transition: the cover (0 → 0.75 s), the swap,
 * then the reveal (0.75 → 1.8 s). Independent of the background music; the
 * visitor can switch them off on their own (prefs.sfx).
 */
import { unlockAudio } from "@/lib/audio";
import type { WorldId } from "@/core/types";

const COVER = 0.75; // seconds, same as TRANSIT_IN

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let room: GainNode | null = null;
/** Where the notes of the cue being scheduled go (a per-cue level, see LEVEL). */
let bus: AudioNode | null = null;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0.55;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 4;
  // small generated room so the cues sit in a space
  const conv = ctx.createConvolver();
  const len = Math.floor(ctx.sampleRate * 1.8);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  }
  conv.buffer = ir;
  const wet = ctx.createGain();
  wet.gain.value = 0.3;
  out = ctx.createGain();
  room = ctx.createGain();
  out.connect(comp);
  room.connect(conv).connect(wet).connect(comp);
  room.connect(comp);
  comp.connect(master).connect(ctx.destination);
  return ctx;
}

const mtof = (m: number) => 440 * 2 ** ((m - 69) / 12);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** A pitched note with an attack/decay envelope; `glide` bends the pitch to that frequency. */
function tone(type: OscillatorType, f: number, t: number, a: number, peak: number, d: number, o: { glide?: number; lp?: number; dest?: AudioNode; detune?: number } = {}) {
  const c = ctx!;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f, t);
  if (o.glide) osc.frequency.exponentialRampToValueAtTime(o.glide, t + a + d);
  if (o.detune) osc.detune.value = o.detune;
  let node: AudioNode = osc;
  if (o.lp) {
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(o.lp, t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(150, o.lp / 5), t + a + d);
    osc.connect(lp);
    node = lp;
  }
  node.connect(g).connect(o.dest ?? bus ?? room!);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  osc.start(t);
  osc.stop(t + a + d + 0.05);
}

let noiseBuf: AudioBuffer | null = null;
/** Filtered noise: wind, cloth, rustle, hiss. `to` sweeps the filter frequency. */
function noise(t: number, a: number, peak: number, d: number, type: BiquadFilterType, f: number, o: { to?: number; q?: number; dest?: AudioNode; pan?: number } = {}) {
  const c = ctx!;
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  }
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const flt = c.createBiquadFilter();
  flt.type = type;
  flt.frequency.setValueAtTime(f, t);
  if (o.to) flt.frequency.exponentialRampToValueAtTime(o.to, t + a + d);
  flt.Q.value = o.q ?? 1;
  const g = c.createGain();
  let node: AudioNode = src.connect(flt).connect(g);
  if (o.pan !== undefined && c.createStereoPanner) {
    const p = c.createStereoPanner();
    p.pan.setValueAtTime(o.pan, t);
    p.pan.linearRampToValueAtTime(-o.pan, t + a + d);
    node = node.connect(p);
  }
  node.connect(o.dest ?? bus ?? room!);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  src.start(t, Math.random());
  src.stop(t + a + d + 0.05);
}

/** A struck bell / glass: a few inharmonic partials that ring out. */
function bell(f: number, t: number, peak: number, d = 1.6) {
  [1, 2.76, 5.4].forEach((r, i) => tone("sine", f * r, t, 0.004, peak / (i + 1.5), d / (i + 1)));
}

/** Plucked string (koto, ukulele, mandolin): bright attack, quick filter close. */
function pluck(f: number, t: number, peak: number, d = 0.9) {
  tone("triangle", f, t, 0.004, peak, d, { lp: 5200 });
  tone("sawtooth", f, t, 0.003, peak * 0.25, d * 0.35, { lp: 3000 });
}

/** Drum: a pitched thump falling in pitch, plus an optional slap of noise. */
function drum(f: number, t: number, peak: number, slap = 0) {
  tone("sine", f * 1.8, t, 0.003, peak, 0.28, { glide: f });
  if (slap) noise(t, 0.002, slap, 0.07, "bandpass", 2400, { q: 0.8 });
}

const CUES: Record<WorldId, (t: number) => void> = {
  // golden Art Deco fan opening: a rising glass arpeggio, a shimmer, then a champagne chord
  maison(t) {
    [72, 76, 79, 83, 86, 91].forEach((m, i) => bell(mtof(m), t + i * 0.09, 0.05, 1.2));
    noise(t, 0.5, 0.03, 0.6, "highpass", 7000);
    [60, 64, 67, 71, 74].forEach((m) => tone("sine", mtof(m), t + COVER, 0.02, 0.05, 1.6));
    bell(mtof(96), t + COVER + 0.05, 0.06, 1.8);
  },
  // kilim curtains drawn (heavy cloth), a darbuka "düm tek-tek düm", a little finger cymbal
  anatolia(t) {
    noise(t, 0.35, 0.18, 0.45, "bandpass", 500, { to: 1400, q: 0.7, pan: -0.6 });
    noise(t + 0.08, 0.35, 0.14, 0.45, "bandpass", 600, { to: 1600, q: 0.7, pan: 0.6 });
    const b = t + COVER - 0.05;
    drum(80, b, 0.5);
    drum(300, b + 0.22, 0.12, 0.12);
    drum(300, b + 0.34, 0.1, 0.1);
    drum(80, b + 0.5, 0.45);
    bell(mtof(100), b + 0.5, 0.03, 0.9);
  },
  // the jump to light speed: a rising whoosh, then the drop out of warp and a starry glitter
  cosmos(t) {
    tone("sawtooth", 60, t, 0.6, 0.08, 0.2, { glide: 900, lp: 2400 });
    tone("sine", 120, t, 0.6, 0.1, 0.25, { glide: 1800 });
    noise(t, 0.6, 0.12, 0.3, "bandpass", 400, { to: 6000, q: 1.5 });
    tone("sine", 900, t + COVER, 0.005, 0.12, 0.5, { glide: 70 });
    for (let i = 0; i < 8; i++) tone("sine", mtof(84 + Math.floor(rand(0, 14))), t + COVER + 0.12 + i * 0.08, 0.005, 0.03, 0.6);
  },
  // velvet stage curtains part, then the house pianist plays a warm Dm9 voicing
  jazz(t) {
    noise(t, 0.4, 0.14, 0.4, "lowpass", 900, { to: 400, pan: -0.5 });
    noise(t + 0.05, 0.4, 0.12, 0.4, "lowpass", 900, { to: 400, pan: 0.5 });
    const r = t + COVER;
    [50, 57, 60, 64, 65, 69].forEach((m, i) => {
      tone("triangle", mtof(m), r + i * 0.025, 0.006, 0.07, 1.8, { lp: 2600 });
      tone("sine", mtof(m + 12), r + i * 0.025, 0.006, 0.02, 1.2);
    });
    noise(r, 0.01, 0.04, 0.5, "highpass", 5000); // brush on the snare
  },
  // a gust of spring wind, wind-chime glass (fūrin) and a koto phrase as the petals clear
  sakura(t) {
    noise(t, 0.5, 0.1, 0.8, "bandpass", 700, { to: 1800, q: 0.6, pan: -0.4 });
    [88, 93, 91, 96].forEach((m, i) => bell(mtof(m), t + 0.15 + i * rand(0.1, 0.16), 0.025, 1.4));
    [62, 64, 69, 71, 74].forEach((m, i) => pluck(mtof(m), t + COVER + 0.05 + i * 0.13, 0.08, 1.1));
  },
  // a bubbling flask, a hiss of smoke, then a low brass gong as the glyphs fade
  alchemist(t) {
    for (let i = 0; i < 10; i++) {
      const f = rand(300, 900);
      tone("sine", f, t + i * 0.06 + rand(0, 0.03), 0.004, 0.05, 0.07, { glide: f * 1.8 });
    }
    noise(t + 0.2, 0.4, 0.06, 0.6, "highpass", 3000, { to: 1200 });
    const g = t + COVER;
    [55, 110.3, 166.1, 247.2].forEach((f, i) => tone("sine", f, g, 0.01, 0.12 / (i + 1), 2.2));
  },
  // palm fronds rustling in, a log-drum pattern and a ukulele strum
  tiki(t) {
    for (let i = 0; i < 6; i++) noise(t + i * 0.1, 0.02, 0.08, 0.14, "highpass", 2500, { pan: i % 2 ? 0.6 : -0.6 });
    const b = t + COVER - 0.1;
    [0, 0.14, 0.28, 0.5].forEach((d, i) => drum(i === 3 ? 140 : 220, b + d, 0.25, 0.04));
    [67, 60, 64, 69].forEach((m, i) => pluck(mtof(m), t + COVER + 0.3 + i * 0.03, 0.08, 0.9));
  },
  // a blizzard howl sweeping across, ice crystals chiming, a cold low drone
  boreal(t) {
    noise(t, 0.45, 0.16, 0.7, "bandpass", 500, { to: 2200, q: 3, pan: -0.8 });
    noise(t + 0.1, 0.45, 0.1, 0.6, "bandpass", 800, { to: 3000, q: 4, pan: 0.8 });
    tone("sine", 55, t, 0.4, 0.08, 1.4);
    [95, 100, 98, 103, 107].forEach((m, i) => bell(mtof(m), t + COVER + i * 0.09, 0.025, 1.2));
  },
  // wooden shutters clacking open slat by slat, then a mandolin tremolo in the sun
  riviera(t) {
    for (let i = 0; i < 7; i++) noise(t + i * 0.08, 0.002, 0.14, 0.05, "bandpass", 1500 - i * 60, { q: 3 });
    noise(t + 0.6, 0.002, 0.18, 0.08, "bandpass", 900, { q: 2 });
    const r = t + COVER + 0.05;
    for (let i = 0; i < 10; i++) {
      pluck(mtof(i < 5 ? 76 : 79), r + i * 0.07, 0.05, 0.25);
      pluck(mtof(i < 5 ? 69 : 72), r + i * 0.07 + 0.01, 0.035, 0.25);
    }
  },
};

/** Loudness trim per world, measured offline so every cue lands at about the same RMS. */
const LEVEL: Record<WorldId, number> = { maison: 1, anatolia: 0.65, cosmos: 1.25, jazz: 0.95, sakura: 1.1, alchemist: 0.9, tiki: 0.7, boreal: 1.6, riviera: 1.8 };

/** Play the sound of travelling into `to`. Must be called from a click (browsers need a gesture). */
export function playTransitionSfx(to: WorldId) {
  try {
    const c = ensure();
    if (!c) return;
    unlockAudio(c);
    const g = c.createGain();
    g.gain.value = LEVEL[to];
    g.connect(room!);
    bus = g;
    CUES[to](c.currentTime + 0.02);
    bus = null;
  } catch {
    /* audio unavailable: the transition simply plays in silence */
  }
}

/** A short confirmation chime when the sounds are switched on, so the visitor hears the level. */
export function playSfxPreview(world: WorldId) {
  try {
    const c = ensure();
    if (!c) return;
    unlockAudio(c);
    const t = c.currentTime + 0.02;
    const base = world === "cosmos" || world === "boreal" ? 88 : world === "jazz" || world === "anatolia" ? 74 : 81;
    bell(mtof(base), t, 0.05, 0.9);
    bell(mtof(base + 7), t + 0.1, 0.04, 0.9);
  } catch {
    /* no audio */
  }
}

// ─────────────────────────────────────────── New Year's Eve (the season's opening and the midnight fireworks)

/** Sleigh bells: a handful of tiny bright jingles, shaken once. */
function jingle(t: number, v = 0.03) {
  for (let i = 0; i < 6; i++) {
    const s = t + i * 0.018 + rand(0, 0.01);
    noise(s, 0.001, v, 0.07, "bandpass", rand(6500, 9500), { q: 6 });
    tone("sine", rand(4200, 5600), s, 0.001, v * 0.35, 0.12);
  }
}

/**
 * The lights coming on one by one (the season's opening): a jingle and a rising bell for each of
 * `n` lights, `gap` seconds apart, then a chord when the last one is lit. Call from a tap.
 */
export function playLightsOn(n: number, gap: number) {
  try {
    const c = ensure();
    if (!c) return;
    unlockAudio(c);
    const t0 = c.currentTime + 0.05;
    const climb = [72, 74, 76, 79, 81, 84, 86, 88];
    for (let i = 0; i < n; i++) {
      const t = t0 + i * gap;
      jingle(t, 0.022);
      bell(mtof(climb[i % climb.length] + (i >= climb.length ? 12 : 0)), t, 0.03, 1.4);
    }
    const end = t0 + n * gap + 0.1;
    for (const [i, m] of [72, 76, 79, 84, 88].entries()) bell(mtof(m), end + i * 0.04, 0.035, 2.6);
    for (let k = 0; k < 4; k++) jingle(end + 0.25 + k * 0.16, 0.026);
  } catch {
    /* no audio: the lights come on in silence */
  }
}

/** Fireworks at midnight: whistles up, a thump, a crackle, for about `seconds`. Call from a tap or once allowed. */
export function playFireworks(seconds = 8) {
  try {
    const c = ensure();
    if (!c) return;
    unlockAudio(c);
    const t0 = c.currentTime + 0.05;
    for (let t = t0; t < t0 + seconds; t += rand(0.45, 1.1)) {
      const rise = rand(0.6, 1.1);
      tone("sine", rand(700, 900), t, 0.05, 0.012, rise, { glide: rand(1800, 2600) });
      noise(t + rise, 0.004, 0.16, 0.5, "lowpass", 600, { to: 90 });
      for (let k = 0; k < 14; k++) noise(t + rise + 0.12 + k * rand(0.03, 0.07), 0.001, 0.03, 0.03, "highpass", 5000);
    }
  } catch {
    /* no audio */
  }
}

/** A calendar door opening: a little hinge, a jingle and two bells. Call from a tap. */
export function playDoorChime() {
  try {
    const c = ensure();
    if (!c) return;
    unlockAudio(c);
    const t = c.currentTime + 0.02;
    noise(t, 0.003, 0.05, 0.12, "bandpass", 1800, { to: 900, q: 5 });
    jingle(t + 0.12, 0.024);
    bell(mtof(84), t + 0.16, 0.035, 1.3);
    bell(mtof(91), t + 0.3, 0.028, 1.6);
  } catch {
    /* no audio */
  }
}

// ─────────────────────────────────────────── Guided Making (roadmap 1.3): the timer's sounds

/** One note on each world's instrument, for the timer's last seconds and its start. */
const NOTE: Record<WorldId, (f: number, t: number, v: number) => void> = {
  maison: (f, t, v) => bell(f, t, v, 1.1),
  anatolia: (f, t, v) => pluck(f / 2, t, v * 1.4, 0.7),
  cosmos: (f, t, v) => tone("sine", f, t, 0.01, v, 0.6, { glide: f * 1.5 }),
  jazz: (f, t, v) => tone("triangle", f / 2, t, 0.006, v * 1.3, 0.9, { lp: 2600 }),
  sakura: (f, t, v) => pluck(f, t, v * 1.2, 1.2),
  alchemist: (f, t, v) => bell(f / 2, t, v, 1.6),
  tiki: (f, t, v) => drum(f / 6, t, v * 4, v),
  boreal: (f, t, v) => bell(f * 2, t, v * 0.8, 1.4),
  riviera: (f, t, v) => [0, 0.06, 0.12].forEach((d) => pluck(f, t + d, v * 0.9, 0.35)),
};

/** The end of the timer: a short phrase in each world's voice. */
const DONE: Record<WorldId, (t: number) => void> = {
  maison(t) {
    [79, 83, 86, 91].forEach((m, i) => bell(mtof(m), t + i * 0.08, 0.045, 1.4));
  },
  anatolia(t) {
    drum(80, t, 0.45);
    drum(180, t + 0.22, 0.2, 0.12);
    drum(180, t + 0.34, 0.2, 0.12);
    drum(80, t + 0.5, 0.45);
    bell(mtof(93), t + 0.5, 0.02, 0.8);
  },
  cosmos(t) {
    [76, 83, 88].forEach((m, i) => tone("sine", mtof(m), t + i * 0.1, 0.01, 0.05, 0.9, { glide: mtof(m + 12) }));
  },
  jazz(t) {
    [62, 65, 69, 72, 76].forEach((m) => tone("triangle", mtof(m), t, 0.008, 0.04, 1.4, { lp: 3000 }));
    noise(t, 0.002, 0.04, 0.25, "highpass", 6000);
  },
  sakura(t) {
    bell(mtof(96), t, 0.04, 1.8);
    [69, 72, 76].forEach((m, i) => pluck(mtof(m), t + 0.12 + i * 0.12, 0.06, 1.1));
  },
  alchemist(t) {
    bell(mtof(48), t, 0.09, 2.4);
    [0, 0.12, 0.2].forEach((d) => tone("sine", rand(500, 900), t + 0.3 + d, 0.005, 0.03, 0.12, { glide: rand(1200, 1800) }));
  },
  tiki(t) {
    drum(110, t, 0.5);
    drum(165, t + 0.15, 0.4);
    [67, 71, 74, 79].forEach((m, i) => pluck(mtof(m), t + 0.32 + i * 0.03, 0.05, 0.8));
  },
  boreal(t) {
    [96, 100, 103, 108].forEach((m, i) => bell(mtof(m), t + i * 0.07 + rand(0, 0.02), 0.03, 1.6));
  },
  riviera(t) {
    for (let i = 0; i < 8; i++) pluck(mtof(i < 4 ? 76 : 79), t + i * 0.06, 0.045, 0.25);
    pluck(mtof(64), t + 0.48, 0.07, 1.2);
  },
};

/** A tick in the timer's last seconds (`left` 3, 2, 1) and a note when it starts. Call from a tap or a running timer. */
export function playGuideTick(world: WorldId, left: number) {
  try {
    const c = ensure();
    if (!c) return;
    unlockAudio(c);
    const t = c.currentTime + 0.01;
    const g = c.createGain();
    g.gain.value = LEVEL[world];
    g.connect(room!);
    bus = g;
    NOTE[world](mtof(left > 3 ? 76 : 79 + (3 - left) * 2), t, left > 3 ? 0.05 : 0.035);
    bus = null;
  } catch {
    /* no audio */
  }
}

/** The timer has run out. */
export function playGuideDone(world: WorldId) {
  try {
    const c = ensure();
    if (!c) return;
    unlockAudio(c);
    const g = c.createGain();
    g.gain.value = LEVEL[world];
    g.connect(room!);
    bus = g;
    DONE[world](c.currentTime + 0.02);
    bus = null;
  } catch {
    /* no audio */
  }
}

/**
 * The sound of the work while the timer runs: ice rattling in a shaker, a spoon turning in a
 * mixing glass, a blender's hum, a swizzle stick's clatter, a simmer. Scheduled for `seconds`;
 * the function it returns stops it at once (pause, next step, closing).
 */
export function playWork(method: string, seconds: number): () => void {
  try {
    const c = ensure();
    if (!c) return () => {};
    unlockAudio(c);
    const g = c.createGain();
    g.gain.value = 0.8;
    g.connect(room!);
    bus = g;
    const t0 = c.currentTime + 0.03;
    const end = t0 + seconds;
    if (method === "shake" || method === "dryshake") {
      // a shake is a back-and-forth: ice hits one end, then the other, ~3 times a second
      const dry = method === "dryshake";
      for (let t = t0, k = 0; t < end; t += rand(0.15, 0.18), k++) {
        const v = dry ? 0.05 : 0.11;
        noise(t, 0.002, v, dry ? 0.12 : 0.07, dry ? "lowpass" : "bandpass", dry ? 700 : k % 2 ? 2600 : 3400, { q: 0.9 });
        if (!dry) for (let i = 0; i < 3; i++) tone("sine", rand(2400, 4200), t + rand(0, 0.03), 0.001, 0.012, 0.05);
      }
    } else if (method === "stir") {
      // the spoon goes round about twice a second; now and then a cube touches the glass
      noise(t0, 1, 0.025, seconds, "bandpass", 900, { q: 0.5 });
      for (let t = t0 + 0.3; t < end; t += rand(0.45, 0.7)) bell(rand(2800, 3600), t, 0.008, 0.25);
    } else if (method === "blend") {
      tone("sawtooth", 95, t0, 0.4, 0.03, seconds, { lp: 900 });
      noise(t0, 0.4, 0.04, seconds, "bandpass", 1500, { q: 0.6 });
    } else if (method === "swizzle") {
      for (let t = t0; t < end; t += rand(0.06, 0.09)) noise(t, 0.001, 0.05, 0.04, "bandpass", rand(2500, 4500), { q: 2 });
    } else if (method === "heat") {
      for (let t = t0 + 1; t < end; t += rand(0.2, 0.9)) noise(t, 0.003, 0.012, 0.05, "bandpass", rand(600, 1400), { q: 3 });
    }
    bus = null;
    return () => {
      try {
        g.gain.cancelScheduledValues(c.currentTime);
        g.gain.setTargetAtTime(0, c.currentTime, 0.04);
        setTimeout(() => g.disconnect(), 400);
      } catch {
        /* already gone */
      }
    };
  } catch {
    return () => {};
  }
}
