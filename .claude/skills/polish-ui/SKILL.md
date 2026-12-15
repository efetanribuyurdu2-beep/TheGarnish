---
name: polish-ui
description: Refine an existing Garnish interface through small, intentional fixes (alignment, spacing, states, consistency, copy, touch targets) without changing its architecture, layout concept or identity. Use for "toparla", "cilala", "polish <page>", or to apply the findings of /design-review.
argument-hint: "<page or component> [finding ids from a review]"
---

# /polish-ui

Small changes that make a screen look finished. Not a redesign: if a fix needs a new layout or a new visual idea, stop and suggest `/premium-ui` or `/design-direction`.

1. **Scope**: the named page or component. If a `/design-review` or `/impeccable critique` ran on it (`.impeccable/critique/`), start from its findings; otherwise list what you will touch first and keep it short.
2. **Use Impeccable's polish playbook** (`.claude/skills/impeccable/reference/polish.md`, read `reference/craft-floor.md` before editing). Do not run a second polish method.
3. **Garnish rules while editing**: tokens only (`--bg --surface --ink --muted --accent --line --font-*`, `--fs-*`), the world UI kit classes (`.btn`, `.btn.ghost`, `.chip`, `.input`), a rule about one world goes in that world's `world.css`, server drawing (no window, clock or random while rendering), Turkish casing, TR and EN text for every new word, hit areas ≥ 44 px on phones, `prefers-reduced-motion`.
4. **One fix, one reason**: each change answers a finding. No new dependencies.
5. **Check**: `npm run lint`, `npm test`, `npm run build`, then on :3100 `npm run design -- --page <route>` for the worlds touched and screenshots at 390 and 1280 in three worlds; `npm run smoke -- --quick` before saying it is done.
6. **Report in Turkish**: what changed per finding, before/after screenshots, what was left and why.
