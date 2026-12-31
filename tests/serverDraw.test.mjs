// Drawing pages on the server (roadmap 0.4): the preferences cookie and the boot script that
// brings it up to date, each world's fonts, and the recipe data for search engines.
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { existsSync, readFileSync } from "node:fs";
import { COOKIE, COOKIE_BOOT, NAV_KEY, WORLD_IDS, cookieLine, decodeShown, encodeShown, langFrom, shownFor } from "@/lib/prefsCookie";
import { BASE, DISPLAY, FAMILY_NAMES, WORLD_FONTS, fontsHref, namesHref } from "@/lib/fonts";
import { recipeLd, ldJson, cardWorld } from "@/lib/recipeData";
import { themeCSS } from "@/core/themeKit";
import { themeVersion } from "@/lib/themeVersion";
import { themeFile } from "@/lib/themeFile";
import { WORLD_DEFS } from "@/core/worlds";
import { WORLDS } from "@/core/data/worlds";
import { COCKTAILS } from "@/core/data/cocktails";
import { PAGE_ITEMS } from "@/lib/pages";

test("the cookie carries world, palette, language and 0%, and refuses anything else", () => {
  for (const world of [...WORLD_IDS, null])
    for (const lang of ["tr", "en"])
      for (const zero of [true, false]) {
        const s = { world, palette: "bordeaux", lang, zero };
        assert.deepEqual(decodeShown(encodeShown(s)), s);
      }
  assert.equal(encodeShown({ world: null, palette: "noir", lang: "en", zero: false }), "-.noir.en.0");
  for (const bad of [undefined, "", "riviera", "riviera.noir.de.0", "atlantis.noir.tr.0", "maison.gold.tr.0", "maison.noir.tr.2", "maison.noir.tr.0;x"])
    assert.equal(decodeShown(bad), null, String(bad));
  assert.deepEqual(WORLD_IDS, WORLDS.map((w) => w.id), "the cookie knows every world");
  assert.match(cookieLine({ world: "tiki", palette: "noir", lang: "tr", zero: true }), /^garnish=tiki\.noir\.tr\.1; Path=\/; Max-Age=\d+; SameSite=Lax$/);
});

test("a first visit is drawn in the language the browser asks for first, English when unsure", () => {
  assert.equal(langFrom("tr-TR,tr;q=0.9,en;q=0.8"), "tr");
  assert.equal(langFrom("en-GB,tr;q=0.8"), "en");
  assert.equal(langFrom("de-DE"), "en");
  assert.equal(langFrom(null), "en");
  assert.deepEqual(shownFor(undefined, "tr"), { world: null, palette: "noir", lang: "tr", zero: false });
  assert.deepEqual(shownFor("jazz.noir.en.1", "tr"), { world: "jazz", palette: "noir", lang: "en", zero: true }, "the cookie wins");
  assert.deepEqual(shownFor("garbage", "tr-TR").world, null);
});

/** Runs the boot script's cookie part as a browser would: saved prefs, the cookie, what the server drew. */
function boot({ saved, cookie = "", shown, synced = null, type = "navigate", cookiesWork = true }) {
  let jar = cookie ? `${COOKIE}=${cookie}` : "";
  const store = new Map(synced ? [["garnish:synced", synced]] : []);
  let reloaded = false;
  const document = {
    get cookie() { return jar; },
    set cookie(v) { if (cookiesWork) jar = v.split(";")[0]; },
  };
  vm.runInNewContext(COOKIE_BOOT, {
    p: saved, h: { dataset: { shown } }, document,
    sessionStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) },
    performance: { getEntriesByType: () => [{ type }] },
    location: { reload: () => (reloaded = true) },
  });
  return { cookie: jar.replace(`${COOKIE}=`, ""), reloaded, nav: store.get(NAV_KEY) ?? null };
}

test("the boot script writes the cookie for a visitor from before it and reloads once", () => {
  const saved = { world: "anatolia", palette: "noir", lang: "tr", zero: false };
  const first = boot({ saved, shown: "-.noir.en.0" });
  assert.deepEqual(first, { cookie: "anatolia.noir.tr.0", reloaded: true, nav: "navigate" }, "drawn for a stranger: reload in their world");
  assert.equal(boot({ saved, shown: "-.noir.en.0", synced: "anatolia.noir.tr.0" }).reloaded, false, "never twice for the same value");
  assert.equal(boot({ saved, shown: "-.noir.en.0", cookiesWork: false }).reloaded, false, "no reload when cookies cannot be written");
  assert.deepEqual(boot({ saved, cookie: "anatolia.noir.tr.0", shown: "anatolia.noir.tr.0" }), { cookie: "anatolia.noir.tr.0", reloaded: false, nav: null }, "in step: nothing to do");
  assert.equal(boot({ saved, shown: "anatolia.noir.tr.0" }).reloaded, false, "cookie missing but the page is right: only write it");
  assert.equal(boot({ saved, shown: "-.noir.en.0", type: "back_forward" }).nav, "back_forward", "the reload remembers how the visitor came");
  assert.deepEqual(boot({ saved: {}, shown: "-.noir.en.0" }), { cookie: "", reloaded: false, nav: null }, "a first visit leaves it to the page");
  assert.equal(boot({ saved: { ...saved, zero: true }, shown: "anatolia.noir.tr.0", cookie: "anatolia.noir.tr.0" }).cookie, "anatolia.noir.tr.1");
  // a saved world that is not one of ours is no world yet, as the page reads it (prefsClean.ts)
  assert.equal(boot({ saved: { ...saved, world: "" }, shown: "-.noir.tr.0" }).cookie, "-.noir.tr.0");
  assert.equal(boot({ saved: { ...saved, world: "atlantis" }, shown: "-.noir.tr.0" }).cookie, "-.noir.tr.0", "never an unknown world in the cookie");
  assert.equal(boot({ saved: { ...saved, world: "atlantis" }, shown: "-.noir.tr.0" }).reloaded, false);
});

test("every font the stylesheet names is loaded by its world, or by every page", () => {
  const own = Object.fromEntries(WORLD_IDS.map((w) => [w, readFileSync(new URL(`../src/core/worlds/${w}/world.css`, import.meta.url), "utf8")]));
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8") + Object.values(own).join("\n");
  const faces = (decls) => [...decls.matchAll(/(?:font-family|--font-[a-z]+):\s*"([^"]+)"/g)].map((m) => m[1]).filter((f) => f !== "Courier New" && !f.startsWith("Garnish "));
  // our own small faces, the Turkish letters a world's face lacks: declared where they are used, their files on the site
  for (const [w, own1] of Object.entries(own)) {
    const at = [...own1.matchAll(/@font-face \{ font-family: "([^"]+)"; src: url\("(\/fonts\/[^"]+)"\)/g)];
    for (const [, , file] of at) assert.ok(existsSync(new URL(`../public${file}`, import.meta.url)), file);
    for (const [, f] of own1.matchAll(/--font-[a-z]+:\s*"(Garnish [^"]+)"/g)) assert.ok(at.some((x) => x[1] === f), `${w} declares ${f}`);
  }
  for (const f of new Set(faces(css))) assert.ok(FAMILY_NAMES.includes(f), `${f} is in fonts.ts`);
  // a rule about one world (its tokens, .wmenu-riviera, .echo under [data-world]…) uses that world's faces, or every page's
  const ids = WORLD_IDS.join("|");
  for (const [, selector, decls] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const worlds = new Set([...selector.matchAll(new RegExp(`(?:data-world="|-)(${ids})\\b`, "g"))].map((m) => m[1]));
    if (worlds.size !== 1) continue;
    const [w] = worlds;
    for (const f of faces(decls)) assert.ok([...BASE, ...WORLD_FONTS[w]].includes(f), `${selector.trim()} uses ${f}: add it to WORLD_FONTS.${w}`);
  }
  assert.equal(new Set(Object.values(DISPLAY)).size, 9);
  for (const w of WORLD_IDS) assert.ok(WORLD_FONTS[w].includes(DISPLAY[w]), `${w}'s display face is its own`);
  // a world's address is small: never the Japanese families outside Sakura
  for (const w of WORLD_IDS.filter((x) => x !== "sakura")) assert.ok(!/Zen|Shippori/.test(fontsHref([w])), w);
  assert.ok(fontsHref().includes("family=Shippori+Mincho"), "every family when none is named");
  const names = namesHref("Sakura");
  assert.match(names, /&text=[A-Za-z%]+&display=swap$/);
  assert.equal(decodeURIComponent(names.split("&text=")[1].split("&")[0]), "AKRSUakru", "the letters, both cases");
});

test("the theme splits into one file per world, and the version follows the content", () => {
  assert.equal(themeCSS(), WORLD_IDS.map((w) => themeCSS([w])).join("\n"));
  assert.equal(themeFile(), WORLD_IDS.map((w) => themeFile([w])).join("\n"));
  for (const w of WORLD_IDS) {
    const file = themeFile([w]);
    assert.ok(file.startsWith(`[data-world="${w}"],.wc-${w}{`), `${w}: its motifs first`);
    assert.ok(file.includes(readFileSync(new URL(`../src/core/worlds/${w}/world.css`, import.meta.url), "utf8")), `${w}: then its own rules`);
  }
  const v = themeVersion();
  assert.match(v, /^[0-9a-z]+$/);
  process.env.GARNISH_WORLD_CSS = "another";
  assert.notEqual(themeVersion(), v, "a changed world.css changes the address");
  delete process.env.GARNISH_WORLD_CSS;
});

test("each world lives in its folder: its definition, its motifs and only its own rules", () => {
  assert.deepEqual(Object.keys(WORLD_DEFS), WORLD_IDS);
  assert.deepEqual(WORLDS.map((w) => w.id), WORLD_IDS);
  for (const w of WORLD_IDS) assert.equal(WORLD_DEFS[w].world.id, w);
  const ids = WORLD_IDS.join("|");
  const named = (selector) => new Set([...selector.matchAll(new RegExp(`\\b(${ids})\\b`, "g"))].map((m) => m[1]));
  // a selector list's parts: commas outside :is(…) and other brackets
  const parts = (sel) => {
    const out = [""];
    let depth = 0;
    for (const ch of sel) {
      depth += ch === "(" ? 1 : ch === ")" ? -1 : 0;
      if (ch === "," && !depth) out.push("");
      else out[out.length - 1] += ch;
    }
    return out;
  };
  const rules = (css) => [...css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@font-face \{[^{}]*\}/g, "").replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "").matchAll(/([^{}@;]+)\{[^{}]*\}/g)].map((m) => m[1].trim());
  for (const w of WORLD_IDS) {
    const css = readFileSync(new URL(`../src/core/worlds/${w}/world.css`, import.meta.url), "utf8");
    for (const sel of rules(css)) for (const one of parts(sel)) assert.deepEqual([...named(one)], [w], `${w}/world.css: ${one.trim()} is about ${w} alone`);
  }
  // a rule about one world alone belongs in that world's file, not in the stylesheet every page loads;
  // but the transition into it and its card are seen from other worlds, before its file has loaded
  const globals = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  for (const sel of rules(globals)) {
    if (/\.(wt|wc)-/.test(sel)) continue;
    const each = parts(sel).map(named);
    const only = each.every((p) => p.size === 1) && new Set(each.map((p) => [...p][0])).size === 1;
    assert.ok(!only, `${sel.replace(/\s+/g, " ")} names only ${[...each[0]][0]}: move it to src/core/worlds/${[...each[0]][0]}/world.css`);
  }
});

test("every drink's recipe data says what its page says", () => {
  for (const c of COCKTAILS)
    for (const lang of ["tr", "en"]) {
      const ld = recipeLd(c, lang, "https://garnish.test");
      assert.equal(ld["@type"], "Recipe");
      assert.equal(ld.name, c.name[lang]);
      assert.equal(ld.recipeIngredient.length, c.parts.length, c.id);
      assert.ok(ld.recipeIngredient.every((s) => s && !s.includes("undefined")), c.id);
      assert.ok(ld.recipeInstructions.length >= 3 && ld.recipeInstructions.every((s, i) => s.text && s.position === i + 1), c.id);
      assert.match(ld.nutrition.calories, /^\d+ calories$/);
      assert.match(ld.totalTime, /^PT\d+M$/);
      assert.ok(ld.description.length > 10, c.id);
      assert.deepEqual(ld.image, [`https://garnish.test/api/card?c=${c.id}.${cardWorld(c)}.${lang}&f=wide`, `https://garnish.test/api/card?c=${c.id}.${cardWorld(c)}.${lang}&f=tall`]);
      assert.ok(!ldJson(ld).includes("<"), "nothing can close the script tag");
      assert.equal(JSON.parse(ldJson(ld)).name, c.name[lang]);
    }
  const negroni = recipeLd(COCKTAILS.find((c) => c.id === "negroni"), "en", "https://garnish.test");
  assert.deepEqual(negroni.recipeIngredient, ["30 ml London Dry Gin", "30 ml Campari", "30 ml Sweet Vermouth"]);
  assert.equal(negroni.recipeInstructions.at(-1).text, "Garnish: orange twist.");
});

test("every page in the menu has a title and a description in both languages", () => {
  for (const [href, key, sub] of PAGE_ITEMS) {
    assert.match(href, /^\/[a-z-]+$/);
    assert.ok(key.startsWith("nav_"), href);
    assert.ok(sub.tr && sub.en, href);
  }
});
