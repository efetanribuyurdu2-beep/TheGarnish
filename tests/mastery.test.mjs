// Ustalık Yolu (the Mastery Path, roadmap 1.5): six lessons of three drinks, stamps from the
// Palate Journal's "made" entries, the path's state and the Usta card's day.
import { test } from "node:test";
import assert from "node:assert/strict";
import { COCKTAILS, ROOTS } from "@/core/data/cocktails.ts";
import { ingredientById } from "@/core/data/ingredients.ts";
import { pour } from "@/core/zero.ts";
import { guideSteps } from "@/lib/guide.ts";
import { LESSONS, ROMAN, TOTAL, cleanMastery, familyOf, lessonOf, masterDay, pathOf, stampFor } from "@/lib/mastery.ts";

const cat = (id) => ingredientById(id)?.category;
const find = (id) => COCKTAILS.find((c) => c.id === id);
const made = (drink, date = "2026-12-15", kind = "made") => ({ id: `j-${drink}-${date}`, drink, kind, rating: 0, note: "", date });
const all = LESSONS.flatMap((x) => x.drinks.map((d) => d.id));

test("six lessons, one per family, in the families' order, three drinks each", () => {
  assert.equal(LESSONS.length, 6);
  assert.equal(ROMAN.length, LESSONS.length);
  assert.deepEqual(LESSONS.map((x) => x.root), ROOTS.map((r) => r.id));
  assert.equal(TOTAL, 18);
  assert.equal(new Set(all).size, all.length, "no drink in two lessons");
  for (const lesson of LESSONS) {
    assert.equal(lesson.drinks.length, 3);
    assert.ok(familyOf(lesson).name.tr, lesson.root);
    for (const key of ["title", "skill", "text", "rule"]) {
      for (const lang of ["tr", "en"]) assert.ok(lesson[key][lang].trim().length > 2, `${lesson.root} ${key} ${lang}`);
      assert.notEqual(lesson[key].tr, lesson[key].en, `${lesson.root} ${key} is translated`);
    }
    assert.ok(lesson.text.tr.length < 320 && lesson.text.en.length < 320, `${lesson.root}: the lesson stays short`);
  }
});

test("every lesson drink exists, is of its family, can be guided and poured 0%", () => {
  for (const lesson of LESSONS) {
    for (const d of lesson.drinks) {
      const c = find(d.id);
      assert.ok(c, d.id);
      assert.equal(c.root, lesson.root, `${d.id} belongs to ${lesson.root}`);
      assert.ok(!c.season, `${d.id}: never a season's drink (always on the menu)`);
      assert.ok(d.learn.tr && d.learn.en && d.learn.tr !== d.learn.en, d.id);
      assert.ok(guideSteps(c, 1, cat).length >= 4, `${d.id} has a guide`);
      const zero = pour(c, true).c;
      assert.ok(zero.parts.length > 0, `${d.id} 0%`);
      assert.ok(guideSteps(zero, 1, cat).length >= 4, `${d.id} 0% has a guide`);
    }
  }
  assert.deepEqual(lessonOf("negroni"), { lesson: 1, index: 2 });
  assert.deepEqual(lessonOf("painkiller"), { lesson: 5, index: 2 });
  assert.equal(lessonOf("cosmopolitan"), null);
  assert.equal(lessonOf("my-own"), null);
});

test("stamps from storage are checked; made entries already in the journal count", () => {
  assert.deepEqual(cleanMastery(null), {});
  assert.deepEqual(cleanMastery([1, 2]), {});
  assert.deepEqual(cleanMastery({ negroni: "2026-12-01", mojito: "yesterday", cosmopolitan: "2026-12-01", "<x>": "2026-12-01", martini: 5 }), { negroni: "2026-12-01" });
  const journal = [made("daiquiri", "2026-12-10"), made("daiquiri", "2026-12-03"), made("gimlet", "2026-12-04", "had"), made("diamant", "2026-12-05")];
  assert.deepEqual(cleanMastery({ negroni: "2026-12-01" }, journal), { negroni: "2026-12-01", daiquiri: "2026-12-03" }, "the earliest made day; had and non-lesson drinks do not stamp");
  assert.deepEqual(cleanMastery({ daiquiri: "2026-11-30" }, journal), { daiquiri: "2026-11-30" }, "a stamp is never moved later");
});

test("saving a made entry stamps a lesson drink once", () => {
  assert.equal(stampFor({}, made("cosmopolitan")), null);
  assert.equal(stampFor({}, made("negroni", "2026-12-15", "had")), null, "had is not made");
  assert.equal(stampFor({ negroni: "2026-12-01" }, made("negroni")), null, "already stamped");
  assert.deepEqual(stampFor({}, made("negroni")), { drink: "negroni", lesson: 1, got: 1, lessonDone: false, master: false });
  assert.deepEqual(stampFor({ martini: "2026-12-01", manhattan: "2026-12-02" }, made("negroni")), { drink: "negroni", lesson: 1, got: 3, lessonDone: true, master: false });
  const almost = Object.fromEntries(all.filter((id) => id !== "painkiller").map((id) => [id, "2026-12-10"]));
  assert.deepEqual(stampFor(almost, made("painkiller", "2026-12-20")), { drink: "painkiller", lesson: 5, got: 3, lessonDone: true, master: true });
});

test("the path: how far, which lesson is open, the next drink, the card's day", () => {
  const empty = pathOf({});
  assert.equal(empty.got, 0);
  assert.equal(empty.master, false);
  assert.deepEqual(empty.next, { lesson: 0, drink: "old-fashioned" });
  assert.deepEqual(empty.lessons.map((x) => x.open), [true, false, false, false, false, false]);

  // lessons can be taken in any order; the open one is the first not finished
  const some = { "old-fashioned": "2026-12-01", sazerac: "2026-12-02", "antep-old-fashioned": "2026-12-03", martini: "2026-12-04", daiquiri: "2026-12-05" };
  const p = pathOf(some);
  assert.equal(p.got, 5);
  assert.deepEqual(p.lessons.map((x) => x.got), [3, 1, 1, 0, 0, 0]);
  assert.deepEqual(p.lessons.map((x) => x.done), [true, false, false, false, false, false]);
  assert.deepEqual(p.next, { lesson: 1, drink: "manhattan" });
  assert.equal(masterDay(some), null);

  const full = Object.fromEntries(all.map((id, i) => [id, `2026-12-${String(i + 1).padStart(2, "0")}`]));
  const done = pathOf(full);
  assert.equal(done.master, true);
  assert.equal(done.next, null);
  assert.ok(done.lessons.every((x) => x.done && !x.open));
  assert.equal(masterDay(full), "2026-12-18");
});
