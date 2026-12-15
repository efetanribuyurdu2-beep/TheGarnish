---
name: quality-check
description: Run every available check on Garnish before a change is called done: types, unit tests, build, the browser smoke test, the design audit for the pages touched, accessibility and visual consistency, and report exactly what passed, failed or could not run. Use before a commit or PR, or for "kontrol et", "testleri çalıştır", "quality check".
argument-hint: "[pages touched, e.g. /bar /cocktails/negroni] [--full]"
---

# /quality-check

Run, read the output, report. Never say a check passed without running it in this session.

1. `npm run lint` (tsc), `npm test` (node --test), `npm run build`. Stop and report at the first failure with its output.
2. Start the build: `NODE_USE_ENV_PROXY=1 npx next start -p 3100` in the background (stop it at the end; only the server you started).
3. `npm run smoke -- --quick` (or the full `npm run smoke` with `--full`, ~10 min): console errors, overflow, dotted İ, hydration #418, transition fps.
4. For each page touched: `npm run design -- --page <route>` in at least three worlds (`--world`), and Playwright screenshots at 375, 390, 768, 1024 and 1440 in one world, 390 and 1280 in two more. Look at them.
5. If Unslop's canon is connected, optionally `/audit` the touched files; mark project-typography findings as false positives (docs/FRONTEND-WORKFLOW.md).
6. Secrets: `git diff --cached` and the new files contain no keys, tokens or `.env` values; `.mcp.json` holds only the placeholder.
7. **Report in Turkish** as a table: check · result · detail (counts, failures with file:line). List what was skipped and why (e.g. Unsplash images blocked in this sandbox make `/book` report network errors: known, not caused by the change).
