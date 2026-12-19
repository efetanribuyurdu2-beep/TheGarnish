// The atmosphere pilot (WebGL effects): the quality steps, Cosmos's constellations, the Jazz curtain's boot script.
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { STEPS, WINDOW, BUDGET, median, nextScale, canvasSize } from "@/lib/atmos/quality";
import { CONSTELLATIONS, boxOf, starsOf, lit } from "@/lib/atmos/constellations";
import { CURTAIN_BOOT, CURTAIN_KEY } from "@/lib/atmos/boot";
import { COCKTAILS } from "@/core/data/cocktails";

const frames = (ms, n = WINDOW) => Array.from({ length: n }, () => ms);

test("median of odd, even and empty windows", () => {
  assert.equal(median([]), 0);
  assert.equal(median([5, 1, 3]), 3);
  assert.equal(median([4, 1, 3, 2]), 2.5);
});

test("a smooth window keeps the scale, a slow one steps down, the last slow step stops", () => {
  assert.equal(nextScale(frames(16), 1), 1);
  assert.equal(nextScale(frames(30), 1), 0.75);
  assert.equal(nextScale(frames(30), 0.75), 0.5);
  assert.equal(nextScale(frames(30), 0.5), 0.35);
  assert.equal(nextScale(frames(30), STEPS.at(-1)), null);
  // An effect that starts between steps goes to the next one below it.
  assert.equal(nextScale(frames(30), 0.6), 0.35);
});

test("30 fps has its own budget; short windows and long gaps say nothing", () => {
  assert.equal(nextScale(frames(BUDGET[30] - 1), 1, 30), 1);
  assert.equal(nextScale(frames(BUDGET[30] + 1), 1, 30), 0.75);
  assert.equal(nextScale(frames(40, WINDOW - 1), 1), 1);
  assert.equal(nextScale([...frames(40, WINDOW - 1), 400], 1), 1);
});

test("the canvas never goes past 2 device pixels per CSS pixel, nor to zero", () => {
  assert.deepEqual(canvasSize(390, 844, 3, 0.5), [390, 844]);
  assert.deepEqual(canvasSize(1280, 800, 1, 0.75), [960, 600]);
  assert.deepEqual(canvasSize(100, 100, 0, 1), [100, 100]);
  assert.deepEqual(canvasSize(0, 0, 2, 0.35), [1, 1]);
});

test("every constellation opens a Cosmos signature and its lines join its own stars", () => {
  const ids = new Set();
  for (const c of CONSTELLATIONS) {
    assert.ok(!ids.has(c.id), c.id);
    ids.add(c.id);
    const drink = COCKTAILS.find((d) => d.id === c.drink);
    assert.ok(drink, `${c.id} → ${c.drink}`);
    assert.equal(drink.world, "cosmos", c.drink);
    assert.ok(c.name.tr && c.name.en);
    for (const [a, b] of c.lines) assert.ok(c.pts[a] && c.pts[b] && a !== b, `${c.id} ${a}-${b}`);
  }
});

test("constellations sit on the screen and apart, on a phone and a desktop", () => {
  for (const [vw, vh] of [[390, 844], [1280, 800], [844, 390]]) {
    const boxes = CONSTELLATIONS.map((c) => boxOf(c, vw, vh));
    for (const [i, c] of CONSTELLATIONS.entries()) {
      const [x, y, s] = boxes[i];
      assert.ok(x >= 0 && y >= 0 && x + s <= vw && y + s <= vh, `${c.id} in ${vw}×${vh}`);
      assert.equal(starsOf(c, vw, vh).length, c.pts.length);
      // Its own centre lights it, and no other constellation's centre does.
      for (const [j, d] of CONSTELLATIONS.entries()) {
        const [bx, by, bs] = boxes[j];
        assert.equal(lit(c, [bx + bs / 2, by + bs / 2], vw, vh), i === j, `${c.id} by ${d.id} in ${vw}×${vh}`);
      }
    }
  }
});

function curtain({ world = "jazz", path = "/", seen = false, webdriver = false, search = "", reduce = false } = {}) {
  const classes = new Set();
  const h = { dataset: { world }, classList: { add: (c) => classes.add(c) } };
  const ctx = {
    h,
    location: { pathname: path, search },
    sessionStorage: { getItem: (k) => (seen && k === CURTAIN_KEY ? "1" : null) },
    navigator: { webdriver },
    matchMedia: (q) => ({ matches: reduce && q.includes("reduce") }),
  };
  ctx.window = ctx;
  vm.runInNewContext(CURTAIN_BOOT, ctx);
  return classes.has("perde");
}

test("the curtain closes before paint only on the Jazz home page, once a visit", () => {
  assert.equal(curtain(), true);
  assert.equal(curtain({ world: "maison" }), false);
  assert.equal(curtain({ path: "/cocktails" }), false);
  assert.equal(curtain({ seen: true }), false);
  assert.equal(curtain({ reduce: true }), false);
  assert.equal(curtain({ webdriver: true }), false);
  assert.equal(curtain({ webdriver: true, search: "?perde=1" }), true);
});
