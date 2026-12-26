import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
