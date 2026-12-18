import { test } from "node:test";
import assert from "node:assert/strict";
import { cardFonts, fallbackLabel } from "@/lib/cardFonts.ts";

const theme = { display: { family: "Display" }, body: { family: "Body" }, prose: { family: "Prose" } };
const text = { display: "İçecek", body: "Şişe", prose: "Güneş" };

test("failed font requests leave next/og's built-in font enabled", async (t) => {
  t.mock.method(globalThis, "fetch", async () => { throw new Error("offline"); });
  assert.equal(await cardFonts(theme, text), undefined);
});

test("a missing subset falls back for this card only, then retries just the missing face", async (t) => {
  let failure = true;
  let downloads = 0;
  t.mock.method(globalThis, "fetch", async (url, { signal }) => {
    assert.ok(signal instanceof AbortSignal);
    const u = new URL(url);
    if (u.host === "fonts.googleapis.com") {
      const name = u.searchParams.get("family").split(":")[0].replaceAll(" ", "");
      return new Response(`src: url(https://fonts.gstatic.com/${name}) format('truetype')`);
    }
    downloads++;
    if (failure && u.pathname === "/Body") return new Response("unavailable", { status: 503 });
    return new Response(new Uint8Array([0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]));
  });

  assert.equal(await cardFonts(theme, text), undefined);
  assert.equal(downloads, 4);
  failure = false;
  const fonts = await cardFonts(theme, text);
  assert.deepEqual(fonts.map(f => f.name), ["display", "body", "prose", "brand"]);
  assert.equal(downloads, 5);
  await cardFonts(theme, { ...text, body: "eşŞiş" });
  assert.equal(downloads, 5, "same glyphs reuse a successful subset");
});

test("a 200 error page is not a font", async (t) => {
  t.mock.method(globalThis, "fetch", async url => new Response(
    url.startsWith("https://fonts.googleapis.com/")
      ? "src: url(https://fonts.gstatic.com/err) format('opentype')"
      : "<html>error</html>"
  ));
  assert.equal(await cardFonts(theme, { ...text, display: "New" }), undefined);
});

test("Sakura's built-in labels have Latin readings for the fallback face", () => {
  assert.equal(fallbackLabel("Bar Hanami 花見"), "Bar Hanami");
  assert.equal(fallbackLabel("BAR HANAMI 花見"), "BAR HANAMI");
  assert.equal(fallbackLabel("いらっしゃいませ."), "Irasshaimase.");
  assert.equal(fallbackLabel("İstanbul"), "İstanbul");
});
