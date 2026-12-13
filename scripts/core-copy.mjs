// Copies the shared core (src/core) into another project, Garnish Venue first (roadmap 1.1).
//
// The core lives here, in the site, and is changed only here. Another project gets an exact
// copy in its own src/core, with CORE.json beside it: the site's commit and a sha256 of every
// file, so that project's tests can refuse a copy edited in place.
//
//   npm run core                              copy into ../Garnish-venue
//   npm run core -- --to /path/to/project     copy somewhere else
//   npm run core -- --check                   is the copy there the same as ours? (exit 1 if not)
//
// The copy replaces the whole folder: a file removed from the core goes from the copy too.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CORE = join(ROOT, "src", "core");
const STAMP = "CORE.json";

/** Every file of a core folder, as "a/b.ts" paths, sorted; the stamp left out. */
export function coreFiles(dir) {
  const out = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) out.push(relative(dir, p).split(sep).join("/"));
    }
  };
  if (existsSync(dir)) walk(dir);
  return out.filter((f) => f !== STAMP).sort();
}

/** sha256 of every file of a core folder. */
export function hashes(dir) {
  return Object.fromEntries(coreFiles(dir).map((f) => [f, createHash("sha256").update(readFileSync(join(dir, f))).digest("hex")]));
}

/** What differs between two sets of hashes: files added, removed and changed (in `to` against `from`). */
export function differences(from, to) {
  const keys = [...new Set([...Object.keys(from), ...Object.keys(to)])].sort();
  return keys.flatMap((f) => (!(f in to) ? [`missing  ${f}`] : !(f in from) ? [`extra    ${f}`] : from[f] !== to[f] ? [`changed  ${f}`] : []));
}

function commit() {
  try {
    const sha = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim();
    const dirty = execFileSync("git", ["status", "--porcelain", "--", "src/core"], { cwd: ROOT, encoding: "utf8" }).trim();
    return dirty ? `${sha}+edited` : sha;
  } catch {
    return "unknown";
  }
}

/** Copies src/core into `<project>/src/core` and writes its stamp. Returns the stamp. */
export function copyCore(project, from = CORE) {
  const dest = join(project, "src", "core");
  rmSync(dest, { recursive: true, force: true });
  for (const f of coreFiles(from)) {
    mkdirSync(dirname(join(dest, f)), { recursive: true });
    writeFileSync(join(dest, f), readFileSync(join(from, f)));
  }
  const stamp = { from: "TheGarnish", commit: commit(), files: hashes(dest) };
  writeFileSync(join(dest, STAMP), JSON.stringify(stamp, null, 2) + "\n");
  return stamp;
}

/** The differences between our core and the copy in `<project>/src/core`, and its stamp (or null). */
export function checkCore(project, from = CORE) {
  const dest = join(project, "src", "core");
  const stampPath = join(dest, STAMP);
  const stamp = existsSync(stampPath) ? JSON.parse(readFileSync(stampPath, "utf8")) : null;
  return { stamp, diff: differences(hashes(from), hashes(dest)) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--to");
  const project = resolve(ROOT, at >= 0 ? args[at + 1] ?? "" : "../Garnish-venue");
  if (!existsSync(join(project, "package.json"))) {
    console.error(`No project at ${project} (no package.json). Use --to <path>.`);
    process.exit(2);
  }
  if (args.includes("--check")) {
    const { stamp, diff } = checkCore(project);
    console.log(stamp ? `${project}: core from ${stamp.from} ${stamp.commit}` : `${project}: no ${STAMP}`);
    if (diff.length) {
      console.log(`Differs from this core (${diff.length}):\n  ${diff.join("\n  ")}`);
      process.exit(1);
    }
    console.log("Same as this core.");
  } else {
    const stamp = copyCore(project);
    console.log(`Copied ${Object.keys(stamp.files).length} files into ${join(project, "src", "core")} (${stamp.commit}).`);
    console.log("Then, in that project: type-check, test and build, and commit src/core with its CORE.json.");
  }
}
