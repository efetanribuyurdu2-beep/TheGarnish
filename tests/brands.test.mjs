import { test } from "node:test";
import assert from "node:assert/strict";
import { CHOOSE } from "@/core/data/bottleGuide";
import { INGREDIENTS } from "@/core/data/ingredients";
import { PAGE_ITEMS } from "@/lib/pages";

// the 19 bottles the cellar once recommended by name (roadmap 0.7: a guide to the label instead)
const BRANDS = ["Monkey 47", "Belvedere", "Havana Club", "Appleton", "Hamilton", "Woodford", "Rittenhouse", "Johnnie Walker", "Hibiki", "Fortaleza", "Del Maguey", "Pierre Ferrand", "Tekirdağ", "Dassai", "Carpano", "Dolin", "Cointreau", "St-Germain", "Krug"];

test("no ingredient recommends a brand; the bottle guide takes its place", () => {
  for (const i of INGREDIENTS) assert.equal(i.premium, undefined, i.id);
  for (const [id, text] of Object.entries(CHOOSE)) {
    const ing = INGREDIENTS.find((i) => i.id === id);
    assert.ok(ing, `${id} is not in the cellar`);
    assert.deepEqual(ing.choose, text);
    assert.ok(text.tr && text.en, id);
    for (const b of BRANDS) {
      assert.ok(!text.tr.includes(b) && !text.en.includes(b), `${id} names ${b}`);
    }
  }
  assert.equal(Object.keys(CHOOSE).length, 19);
});

test("the games are gone from every menu", () => {
  assert.ok(!PAGE_ITEMS.some(([href]) => href === "/games"));
});
