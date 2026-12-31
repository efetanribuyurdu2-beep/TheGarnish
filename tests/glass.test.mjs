import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { COCKTAILS } from "@/core/data/cocktails.ts";
import { GLASS_WHY } from "@/lib/glassWhy.ts";
import { GLASS_LABEL } from "@/lib/ui.ts";

test("every glass says why it is chosen, in both languages", () => {
  assert.deepEqual(Object.keys(GLASS_WHY).sort(), Object.keys(GLASS_LABEL).sort());
  for (const [g, x] of Object.entries(GLASS_WHY)) assert.ok(x.tr.length > 40 && x.en.length > 40 && x.tr !== x.en, g);
  for (const c of COCKTAILS) assert.ok(GLASS_WHY[c.glass], `${c.id}: ${c.glass}`);
});

test("/glass-ice shows every glass once, with a drink that is served in it", () => {
  const page = readFileSync(new URL("../src/app/glass-ice/page.tsx", import.meta.url), "utf8");
  const shown = [...page.matchAll(/\["([a-z]+)", "([a-z0-9-]+)"\]/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(shown.map((x) => x[0]).sort(), Object.keys(GLASS_LABEL).sort());
  for (const [g, id] of shown) assert.equal(COCKTAILS.find((c) => c.id === id)?.glass, g, `${id} is not in ${g}`);
});

test("every glass can be kept, shared and drawn: allow lists, room, the live glass and its pictures", async () => {
  const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
  const { ROOM } = await import("@/core/check.ts");
  const live = JSON.parse(src("src/data/glass3d.json")).v;
  for (const g of Object.keys(GLASS_LABEL)) {
    for (const f of ["src/lib/share.ts", "src/lib/prefsClean.ts"]) assert.ok(src(f).match(/const GLASSES: Glass\[\] = \[(.*)\]/)[1].includes(`"${g}"`), `${g} missing in ${f}`);
    assert.ok(ROOM[g] > 0, `${g}: no room`);
    assert.ok(live[g], `${g}: not modelled`);
    for (const part of live[g].clear ? ["shell", "fill"] : ["shell"]) assert.ok(existsSync(new URL(`../public/3b/2/l/${g}-${part}.webp`, import.meta.url)), `${g}-${part}`);
  }
});

test("a drink drawn again has a new address, and every address is a file", () => {
  const scene = JSON.parse(readFileSync(new URL("../src/data/scene3d.json", import.meta.url), "utf8"));
  for (const [id, n] of Object.entries(scene.n)) assert.ok(scene.d[id] && n > 1, id);
  for (const c of COCKTAILS) for (const d of ["d", "t"]) assert.ok(existsSync(new URL(`../public/3b/2/${d}/${c.id}.webp`, import.meta.url)), `${d}/${c.id}`);
});

test("the live glass follows every vessel's outline: no liquid outside the wall, round floors stay round", async () => {
  const { outline } = await import("@/lib/stage/outline.ts");
  const live = JSON.parse(readFileSync(new URL("../src/data/glass3d.json", import.meta.url), "utf8")).v;
  // a straight tumbler: its own half width all the way, closed at the front of its floor
  const tube = Array.from({ length: 41 }, (_, i) => [0.8 - i * 0.01, 0.1, 0.02, i]);
  const o = outline(tube, 40);
  assert.ok(Math.abs(o.foot - 0.82) < 1e-9 && o.w[0] < 0.02);
  for (const w of o.w.slice(3)) assert.ok(Math.abs(w - 0.1) < 1e-6);
  for (const [g, v] of Object.entries(live)) {
    if (!v.clear) continue;
    const belly = Math.max(...v.p.map((r) => r[1]));
    const whole = outline(v.p, 40);
    for (const to of [4, 12, 24, 40]) {
      const { foot, w } = outline(v.p, to);
      assert.ok(foot >= v.p[0][0] - 1e-9 && foot <= whole.foot + 1e-9, g);
      assert.ok(w.every((x) => x >= 0 && x <= belly + 1e-9), g);
      // at its surface the liquid is as wide as the ring it reaches
      assert.ok(w[40] >= v.p[to][1] - 1e-6, `${g} at ${to}`);
    }
  }
});

test("every bottle has its picture, with a Turkish and an English label, cut to the same size", async () => {
  const { INGREDIENTS } = await import("@/core/data/ingredients");
  const size = (lang, id) => {
    // a lossy WebP with transparency: its canvas is written in the VP8X chunk
    const b = readFileSync(new URL(`../public/3b/2/b/${lang}${id}.webp`, import.meta.url));
    assert.equal(b.toString("latin1", 12, 16), "VP8X", id);
    return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  };
  for (const { id } of INGREDIENTS) assert.deepEqual(size("en/", id), size("", id), id);
});
