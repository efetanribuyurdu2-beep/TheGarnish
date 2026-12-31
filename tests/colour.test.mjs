import test from "node:test";
import assert from "node:assert/strict";
import { analyse } from "@/core/balance.ts";
import { mixColour } from "@/core/colour.ts";
import { COCKTAILS } from "@/core/data/cocktails.ts";
import { INGREDIENTS, ingredientById } from "@/core/data/ingredients.ts";

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const of = (id) => {
  const c = COCKTAILS.find((x) => x.id === id);
  return rgb(analyse(c.parts, c.method).color);
};

test("an ingredient on its own keeps its own colour", () => {
  for (const ing of INGREDIENTS) {
    const a = rgb(ing.color);
    const b = rgb(mixColour([{ ing, ml: 60 }], 60));
    a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) <= (v < 14 ? 14 : 3), `${ing.id}: ${a} → ${b}`)); // what is black stays black
  }
});

test("a spoonful of a dark liqueur colours the whole glass", () => {
  const [r, g, b] = of("kir-royal");
  assert.ok(r > 190 && g < 110 && b < 130, `Kir Royal ${[r, g, b]}`);
  const [ar, ag, ab] = of("aviation");
  assert.ok(ab > ag + 8 && ar > 170, `Aviation ${[ar, ag, ab]}`);
  const [nr, ng, nb] = of("negroni");
  assert.ok(nr > 150 && ng < 40 && nb < 40, `Negroni ${[nr, ng, nb]}`);
});

test("cream hides, water thins, clear stays clear", () => {
  const [wr, wg, wb] = of("white-russian");
  assert.ok(wr > wg && wg > wb && wr > 140, `White Russian ${[wr, wg, wb]}`);
  assert.ok(Math.min(...of("gin-tonic")) > 235);
  const campari = ingredientById("campari");
  const short = rgb(mixColour([{ ing: campari, ml: 30 }], 60));
  const long = rgb(mixColour([{ ing: campari, ml: 30 }], 200));
  assert.ok(long[1] > short[1] && long[2] > short[2]);
});
