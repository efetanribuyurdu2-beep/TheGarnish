#!/usr/bin/env node
// The automatic check (src/core/check.ts) over every drink: errors, then warnings, then a line per kind.
//   npm run check-drinks [-- --all]   (--all also lists each drink's numbers)
import { COCKTAILS, GARNISHES } from "../src/core/data/cocktails.ts";
import { analyse } from "../src/core/balance.ts";
import { checkAll, kindOf } from "../src/core/check.ts";

const all = process.argv.includes("--all");
const found = checkAll(COCKTAILS, GARNISHES);
let errors = 0, warns = 0;
const kinds = {};
for (const c of COCKTAILS) {
  const a = analyse(c.parts, c.method);
  const k = kindOf(c, a);
  kinds[k] = (kinds[k] || 0) + 1;
  const f = found.get(c.id);
  errors += f.filter((x) => x.level === "error").length;
  warns += f.filter((x) => x.level === "warn").length;
  if (f.length || all) {
    const nums = `${k} · ${(a.abv * 100).toFixed(1)}% · ${Math.round(a.finalVolume)} ml · sugar ${a.sugar.toFixed(1)} · acid ${a.acid.toFixed(2)}`;
    console.log(`${c.id.padEnd(22)} ${nums}`);
    for (const x of f) console.log(`   ${x.level === "error" ? "✗" : "·"} ${x.rule}: ${x.msg}`);
  }
}
console.log(`\n${COCKTAILS.length} drinks · ${errors} errors · ${warns} warnings · ${Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(" · ")}`);
process.exit(errors ? 1 : 0);
