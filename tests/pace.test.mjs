import assert from "node:assert/strict";
import { test } from "node:test";
import { Pace, SHARP, WINDOW } from "../src/lib/stage/pace.ts";

/** feeds `n` windows of the same gap */
const feed = (p, gap, n = 1) => {
  let changed = 0;
  for (let i = 0; i < n * WINDOW; i++) if (p.push(typeof gap === "function" ? gap(p) : gap)) changed++;
  return changed;
};

test("a phone that keeps up keeps its sharp room, at 60, 90 and 120 Hz", () => {
  for (const gap of [16.7, 11.1, 8.3]) {
    const p = new Pace();
    assert.equal(feed(p, gap, 20), 0);
    assert.equal(p.sharp, 1);
    assert.ok(p.alive);
  }
});

test("a room that is too heavy is drawn softer, only as far as it helps", () => {
  // each frame takes as long as its pixels
  const p = new Pace();
  feed(p, (q) => Math.max(16.7, 30 * q.sharp ** 2), 20);
  assert.equal(p.step, 1);
  const q = new Pace();
  feed(q, (r) => Math.max(16.7, 38 * r.sharp ** 2 + 4), 20);
  assert.equal(q.step, 2);
});

test("far behind, it takes two steps at once, and the last one is a room at rest", () => {
  const p = new Pace();
  for (let i = 0; i < 12; i++) p.push(80);
  assert.equal(p.step, 2);
  feed(p, (q) => 80 * q.sharp ** 2, 6);
  assert.equal(p.step, SHARP.length - 1);
  assert.ok(!p.alive);
});

test("a phone saving its battery draws 30 a second whatever we do: the room is given back its sharpness, for good", () => {
  const p = new Pace();
  assert.equal(feed(p, 33.3, 20), 2);
  assert.equal(p.step, 0);
});

test("a long stop says nothing", () => {
  const p = new Pace();
  for (let i = 0; i < 400; i++) p.push(i % 10 ? 16.7 : 900);
  assert.equal(p.step, 0);
});
