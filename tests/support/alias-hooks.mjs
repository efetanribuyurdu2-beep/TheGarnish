import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC = new URL("../../src/", import.meta.url);

function withExt(url) {
  const path = fileURLToPath(url);
  for (const ext of ["", ".ts", "/index.ts"]) if (existsSync(path + ext) && (ext || /\.[cm]?[jt]s$/.test(path))) return pathToFileURL(path + ext).href;
  return null;
}

export async function resolve(spec, ctx, next) {
  // a world's CSS imported `with { type: "text" }` (src/lib/worldCss.ts): load() hands it over as a string
  if (spec.endsWith(".css") && ctx.importAttributes?.type === "text") {
    const url = spec.startsWith("@/") ? new URL(spec.slice(2), SRC).href : spec;
    const r = await next(url, { ...ctx, importAttributes: {} });
    return { ...r, importAttributes: {}, format: "css-text", shortCircuit: true };
  }
  if (spec.startsWith("@/")) {
    const hit = withExt(new URL(spec.slice(2), SRC));
    if (hit) return { url: hit, shortCircuit: true };
  } else if ((spec.startsWith("./") || spec.startsWith("../")) && ctx.parentURL?.includes("/src/")) {
    const hit = withExt(new URL(spec, ctx.parentURL));
    if (hit) return { url: hit, shortCircuit: true };
  }
  return next(spec, ctx);
}

export async function load(url, ctx, next) {
  if (ctx.format === "css-text") {
    const { readFile } = await import("node:fs/promises");
    return { format: "module", source: `export default ${JSON.stringify(await readFile(fileURLToPath(url), "utf8"))};`, shortCircuit: true };
  }
  return next(url, ctx);
}
