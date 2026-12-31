import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { icePlaces } from "../src/lib/stage/icePlaces.ts";
import { garnishPlace, GARNISH_H } from "../src/lib/stage/garnishPlace.ts";

const G = JSON.parse(readFileSync(new URL("../src/data/glass3d.json", import.meta.url)));
const [W, H] = [640, 928];
const N = { cube: 3, sphere: 1, collins: 2, crushed: 1 };

test("ice stands inside every vessel, crushed ice from its floor to its lip", () => {
  for (const [id, v] of Object.entries(G.v))
    for (const [kind, n] of Object.entries(N)) {
      const at = icePlaces(kind, n, v.p, v.lv, W, H, v.clear);
      assert.ok(at.length, `${id} ${kind}`);
      for (const i of at) {
        assert.ok(Number.isFinite(i.x + i.y + i.s) && i.s > 0, `${id} ${kind}`);
        assert.ok(i.y < v.p[0][0] * H + 1 && i.y > v.p[40][0] * H - 0.35 * W, `${id} ${kind}: ${i.y}`);
      }
      // a cup you cannot see into: one heap in its mouth
      if (kind === "crushed" && !v.clear) assert.equal(at.length, 1, id);
    }
});

test("every garnish lies on its vessel, and what stands by its stem goes into the ice", () => {
  for (const [id, v] of Object.entries(G.v))
    for (const [g, { o }] of Object.entries(G.g))
      for (const ice of ["none", "cube", "crushed"]) {
        const at = garnishPlace(g, o, v, ice, N[ice] ?? 0, v.lv, W, H);
        assert.ok(at.cut > 0.3 && at.cut <= 1, `${id} ${g} ${ice}: ${at.cut}`);
        const foot = at.top + at.cut * GARNISH_H * W;
        // nothing of a cut stem hangs below the front of the mouth of a cup you cannot see into
        if (!v.clear && at.cut < 1) assert.ok(foot <= (v.p[40][0] + v.p[40][2]) * H + 8, `${id} ${g} ${ice}: ${foot}`);
      }
  const mint = garnishPlace("mint", G.g.mint.o, G.v.tiki, "crushed", 1, G.v.tiki.lv, W, H);
  assert.ok(mint.cut < 0.8);
});
