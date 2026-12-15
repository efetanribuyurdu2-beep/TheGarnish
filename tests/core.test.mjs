// The shared core (src/core): self-contained, and copied exactly by scripts/core-copy.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { coreFiles, copyCore, checkCore } from "../scripts/core-copy.mjs";

const CORE = fileURLToPath(new URL("../src/core/", import.meta.url));
const code = coreFiles(CORE).filter((f) => /\.tsx?$/.test(f));

test("the core imports only itself, by relative paths", () => {
  assert.ok(code.length > 20, "the core's files are found");
  for (const f of code) {
    const src = readFileSync(join(CORE, f), "utf8");
    for (const [, spec] of src.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) {
      assert.ok(spec.startsWith("."), `${f}: "${spec}" is not a relative import`);
      const to = resolve(dirname(join(CORE, f)), spec);
      assert.ok(to.startsWith(CORE), `${f}: "${spec}" leaves the core`);
      assert.ok([".ts", ".tsx", "/index.ts", ""].some((x) => existsSync(to + x)), `${f}: "${spec}" not found`);
    }
  }
});

test("the core knows nothing of the app it runs in", () => {
  for (const f of code) {
    const src = readFileSync(join(CORE, f), "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    assert.ok(!/["']use client["']/.test(src), `${f}: "use client"`);
    for (const g of ["process.env", "window.", "document.", "localStorage", "navigator."]) assert.ok(!src.includes(g), `${f}: ${g}`);
    assert.ok(!/\buse[A-Z]\w*\(/.test(src), `${f}: a hook`);
  }
});

test("the copy is exact, stamped, and an edit in place is found", () => {
  const project = mkdtempSync(join(tmpdir(), "core-copy-"));
  try {
    mkdirSync(join(project, "src", "core", "old"), { recursive: true });
    writeFileSync(join(project, "src", "core", "old", "gone.ts"), "export {};\n");
    const stamp = copyCore(project);
    assert.deepEqual(Object.keys(stamp.files), coreFiles(CORE), "every file, and only those");
    assert.ok(!existsSync(join(project, "src", "core", "old")), "a file the core no longer has goes");
    const saved = JSON.parse(readFileSync(join(project, "src", "core", "CORE.json"), "utf8"));
    assert.equal(saved.from, "TheGarnish");
    assert.match(saved.commit, /^([0-9a-f]{7,}(\+edited)?|unknown)$/);
    assert.deepEqual(checkCore(project).diff, [], "the copy checks as the same");

    writeFileSync(join(project, "src", "core", "types.ts"), readFileSync(join(CORE, "types.ts"), "utf8") + "// edited\n");
    writeFileSync(join(project, "src", "core", "extra.ts"), "export {};\n");
    rmSync(join(project, "src", "core", "zero.ts"));
    assert.deepEqual(checkCore(project).diff, ["extra    extra.ts", "changed  types.ts", "missing  zero.ts"]);
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
});
