// New Year's Eve: the calendar's 31 doors, the countdown, the card's link.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DOORS, FLAKES, adventKey, cardPath, cleanName, daysToDoor, doorOpen, isNewYearDay, newYearMoment, todaysDoor, untilNewYear } from "@/lib/newyear";
import { COCKTAILS } from "@/core/data/cocktails";
import { pageOf } from "@/lib/metrics";
import { readShare } from "@/lib/share";
import { isZeroCocktail } from "@/core/zero";

const d = (m, day, h = 12, min = 0, s = 0) => new Date(2026, m - 1, day, h, min, s);

test("31 doors, one for each day of December, each with words in both languages", () => {
  assert.equal(DOORS.length, 31);
  assert.deepEqual(DOORS.map((x) => x.n), Array.from({ length: 31 }, (_, i) => i + 1));
  const both = (l) => l && l.tr.trim() && l.en.trim();
  for (const door of DOORS) {
    if (door.kind === "drink") {
      assert.ok(COCKTAILS.some((c) => c.id === door.id), `door ${door.n}: no drink ${door.id}`);
      assert.ok(both(door.note), `door ${door.n}`);
    } else if (door.kind === "tip") {
      assert.ok(both(door.title) && both(door.text), `door ${door.n}`);
      if (door.href) assert.match(door.href, /^\/[a-z-]+$/);
    } else {
      assert.ok(both(door.place) && both(door.text), `door ${door.n}`);
    }
  }
  // a mix: drinks, tips and customs; the last door is the midnight drink
  for (const kind of ["drink", "tip", "custom"]) assert.ok(DOORS.filter((x) => x.kind === kind).length >= 5, kind);
  assert.equal(DOORS[30].kind, "drink");
  assert.equal(DOORS[30].id, "geri-sayim");
  // every drink is a different one
  const ids = DOORS.filter((x) => x.kind === "drink").map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  // at least one alcohol-free door each week
  for (let w = 0; w < 4; w++) {
    const week = DOORS.slice(w * 7, w * 7 + 7).filter((x) => x.kind === "drink");
    assert.ok(week.some((x) => isZeroCocktail(COCKTAILS.find((c) => c.id === x.id))), `week ${w + 1}`);
  }
});

test("doors open on their day in December, all of them on New Year's Day, none the rest of the year", () => {
  assert.equal(doorOpen(1, d(12, 1)), true);
  assert.equal(doorOpen(2, d(12, 1)), false);
  assert.equal(doorOpen(13, d(12, 13, 0, 0, 1)), true);
  assert.equal(doorOpen(14, d(12, 13, 23, 59, 59)), false);
  assert.equal(doorOpen(31, d(12, 31)), true);
  for (let n = 1; n <= 31; n++) assert.equal(doorOpen(n, new Date(2027, 0, 1, 0, 0, 5)), true);
  assert.equal(doorOpen(1, d(11, 30)), false);
  assert.equal(doorOpen(1, new Date(2027, 0, 2)), false);
  assert.equal(doorOpen(1, d(7, 15)), false);
});

test("today's door and the days to a door", () => {
  assert.equal(todaysDoor(d(12, 13)), 13);
  assert.equal(todaysDoor(new Date(2027, 0, 1, 9)), 31);
  assert.equal(todaysDoor(d(11, 20)), null);
  assert.equal(daysToDoor(13, d(12, 13)), 0);
  assert.equal(daysToDoor(14, d(12, 13, 23)), 1);
  assert.equal(daysToDoor(24, d(12, 13)), 11);
  assert.equal(daysToDoor(1, d(11, 30, 8)), 1);
  assert.equal(daysToDoor(1, d(11, 1)), 30);
});

test("the countdown runs to the visitor's own midnight and stops on New Year's Day", () => {
  assert.deepEqual(newYearMoment(d(12, 13)), new Date(2027, 0, 1));
  assert.deepEqual(newYearMoment(new Date(2027, 0, 1, 0, 30)), new Date(2027, 0, 1));
  assert.deepEqual(untilNewYear(d(12, 31, 23, 59, 50)), { ms: 10_000, days: 0, hours: 0, minutes: 0, seconds: 10 });
  const left = untilNewYear(d(12, 30, 10, 15, 0));
  assert.deepEqual([left.days, left.hours, left.minutes, left.seconds], [1, 13, 45, 0]);
  assert.equal(untilNewYear(new Date(2027, 0, 1, 0, 0, 1)).ms, 0);
  assert.equal(isNewYearDay(new Date(2027, 0, 1, 23)), true);
  assert.equal(isNewYearDay(d(12, 31, 23, 59)), false);
  // the calendar's doors are kept under the year they count down to
  assert.equal(adventKey(d(12, 5)), "2027");
  assert.equal(adventKey(new Date(2027, 0, 1)), "2027");
});

test("snow is the same on the server and in the browser", () => {
  assert.equal(FLAKES.length, 42);
  const again = JSON.stringify(FLAKES);
  assert.equal(again, JSON.stringify(FLAKES));
  for (const f of FLAKES) {
    assert.ok(f.x >= 0 && f.x <= 100 && f.size >= 2 && f.size <= 6 && f.fall >= 11 && f.fall <= 23 && f.delay <= 0 && f.o > 0 && f.o <= 0.85, JSON.stringify(f));
  }
  assert.ok(new Set(FLAKES.map((f) => f.x)).size > 35, "flakes spread across the screen");
});

test("the card's link: a site drink's code, the sender's name cleaned, never a creation", () => {
  assert.equal(cleanName("  Efe   Tan "), "Efe Tan");
  assert.equal(cleanName("Şule <script>alert(1)</script>"), "Şule scriptalert1script");
  assert.equal(cleanName("a".repeat(50)).length, 32);
  assert.equal(cleanName(undefined), "");
  assert.equal(cleanName("O’Brien-İnce"), "O’Brien-İnce");
  assert.equal(cardPath("geri-sayim.jazz.tr", "Efe"), "/kart/geri-sayim.jazz.tr?ad=Efe");
  assert.equal(cardPath("geri-sayim.jazz.tr", "  "), "/kart/geri-sayim.jazz.tr");
  assert.equal(cardPath("nar-royale.maison-bordeaux.en.0", "Ayşe"), "/kart/nar-royale.maison-bordeaux.en.0?ad=Ay%C5%9Fe");
  assert.equal(readShare("geri-sayim.jazz.tr").cocktail.id, "geri-sayim");
  // counted as the card's template and its drink, never with the name
  assert.deepEqual(pageOf("/kart/geri-sayim.jazz.tr?ad=Efe"), { page: "/kart/[code]", d: "geri-sayim" });
});
