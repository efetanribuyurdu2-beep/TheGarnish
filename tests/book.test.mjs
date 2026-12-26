import test from "node:test";
import assert from "node:assert/strict";
import { COCKTAILS } from "@/core/data/cocktails.ts";
import { BOOK_FROM_SITE } from "@/data/book.ts";
import { BOOK_DETAIL } from "@/data/bookDetail.ts";
import { bookPage } from "@/lib/bookPage.ts";

test("a drink in the book gets its own page, and the pages lead round the whole book", () => {
  const seen = [];
  let id = BOOK_FROM_SITE[0];
  for (let i = 0; i < BOOK_FROM_SITE.length; i++) {
    const p = bookPage(id);
    assert.ok(p, id);
    assert.equal(p.n, i + 1);
    assert.equal(p.of, BOOK_FROM_SITE.length);
    assert.equal(p.d, BOOK_DETAIL[id]);
    seen.push(id);
    id = p.next.id;
  }
  assert.equal(id, BOOK_FROM_SITE[0]);
  assert.equal(new Set(seen).size, BOOK_FROM_SITE.length);
});

test("a drink the book does not tell has no page", () => {
  assert.equal(bookPage("nope"), undefined);
  const other = COCKTAILS.find((c) => !BOOK_FROM_SITE.includes(c.id));
  assert.equal(bookPage(other.id), undefined);
});

test("variations lead to the site's own recipes, never to the drink itself", () => {
  const ids = new Set(COCKTAILS.map((c) => c.id));
  assert.equal(bookPage("negroni").links.Boulevardier, "boulevardier");
  let n = 0;
  for (const id of BOOK_FROM_SITE)
    for (const to of Object.values(bookPage(id).links)) {
      assert.ok(ids.has(to) && to !== id, `${id} → ${to}`);
      n++;
    }
  assert.ok(n >= 30, `only ${n} variations are linked`);
});

test("variation names are English in English", () => {
  for (const [id, d] of Object.entries(BOOK_DETAIL))
    for (const x of d.variations) assert.ok(!/[ğşıİçâ]|\b(hâli|usulü|ile)\b/.test(x.name.en), `${id}: ${x.name.en}`);
});
