// Navigation: the bottom bar's tabs, the parent of every page, the trail behind the back button.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { TABS, tabOf, parentOf, isTabRoot, step, canGoBack } from "@/lib/nav";

test("five tabs in the plan's order, each a real page", () => {
  assert.deepEqual(TABS.map((t) => t.label.tr), ["Keşfet", "Tarifler", "Atölye", "Barım", "Defter"]);
  for (const t of TABS) {
    assert.ok(t.label.en, t.id);
    const dir = t.href === "/" ? "src/app" : `src/app${t.href}`;
    assert.ok(existsSync(new URL(`../${dir}/page.tsx`, import.meta.url)), `${t.href} has a page`);
  }
});

test("every page belongs to a tab", () => {
  const cases = {
    "/": "discover", "/worlds": "discover", "/cellar/gin": "discover", "/secret": "discover", "/fal": "discover",
    "/cocktails": "recipes", "/cocktails/negroni": "recipes", "/r/negroni.jazz.en": "recipes", "/book": "recipes", "/lineage": "recipes", "/season": "recipes", "/shot": "recipes", "/rehber": "recipes",
    "/atelier": "atelier",
    "/bar": "bar", "/party": "bar",
    "/defter": "journal", "/collection": "journal", "/ustalik": "journal",
  };
  for (const [path, tab] of Object.entries(cases)) assert.equal(tabOf(path), tab, path);
  assert.equal(tabOf("/barista"), "discover", "a prefix is not a section");
});

test("the parent page: a drink's list, an ingredient's cellar, otherwise home", () => {
  assert.equal(parentOf("/"), null);
  assert.equal(parentOf("/cocktails/negroni"), "/cocktails");
  assert.equal(parentOf("/r/negroni.jazz.en"), "/cocktails");
  assert.equal(parentOf("/cellar/gin"), "/cellar");
  assert.equal(parentOf("/cellar"), "/");
  assert.equal(parentOf("/atelier/"), "/");
  assert.equal(isTabRoot("/cocktails"), true);
  assert.equal(isTabRoot("/cocktails/negroni"), false);
});

test("the trail: new pages go on top, the browser's back pops, reloads change nothing", () => {
  let t = step([], "/");
  assert.deepEqual(t, ["/"]);
  assert.equal(canGoBack(t), false, "a first page has nothing behind it");
  t = step(t, "/cocktails");
  t = step(t, "/cocktails/negroni");
  assert.equal(canGoBack(t), true);
  assert.deepEqual(step(t, "/cocktails/negroni"), t, "the same page again (a reload)");
  assert.deepEqual(step(t, "/cocktails", true), ["/", "/cocktails"], "back pops");
  assert.deepEqual(step(t, "/cocktails", false), [...t, "/cocktails"], "a link to the previous page is a new page");
  assert.deepEqual(step(t, "/bar", true), [...t, "/bar"], "forward is a new page");
  let long = ["/"];
  for (let i = 0; i < 200; i++) long = step(long, `/cocktails/${i}`);
  assert.equal(long.length, 60, "the trail is capped");
});
