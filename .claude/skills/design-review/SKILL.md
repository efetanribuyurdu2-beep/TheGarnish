---
name: design-review
description: Review a Garnish page or component for visual hierarchy, spacing, typography, consistency and usability across the nine worlds, and return prioritized recommendations. Read-only unless the owner asks for fixes. Use for "bu sayfa nasıl", "tasarımı incele", "design review <page>".
argument-hint: "<page path or route, e.g. /bar or src/components/MyBar.tsx>"
---

# /design-review

A report, not a change. Do not edit files unless the owner asks afterwards.

1. **Resolve the target** to a route and its source files (`src/app/<route>/page.tsx` and the components it renders). If none was given, ask which page.
2. **Read the context**: `PRODUCT.md` (users, principles), `DESIGN.md` (tokens, rules), the "Design rules (0.8)" and "Decisions & gotchas" sections of `CLAUDE.md`. These win over any skill's taste.
3. **Run the Impeccable critique** on the target: follow `.claude/skills/impeccable/reference/critique.md` (`/impeccable critique <target>`), which runs a design review and the detector in two isolated passes and scores the ten heuristics. Do not duplicate it with a second method.
4. **Add what only Garnish needs**, with a production server on :3100 (`npm run build && npx next start -p 3100` when none runs):
   - the page in at least three worlds with different display faces (e.g. Maison, Alchemist, Riviera) at 390 and 1280, seeded as `scripts/design-audit.mjs` seeds a visitor (localStorage `garnish:prefs:v1` + the `garnish` cookie);
   - `npm run design -- --page <route> --world <w>` for type floors, contrast, measure and ornament;
   - Turkish casing (`lang={nameLang(name)}`) and both languages.
5. **Sort out false positives**: caps labels, eyebrows, ornaments, a world's wall gradient and `·` separators are the worlds' typography (docs/FRONTEND-WORKFLOW.md). Name them as such; do not recommend removing them.
6. **Report in Turkish**: a score table, 3–5 priority issues (P0–P3, what, why it matters for whom, the concrete fix, the command that would fix it: `/polish-ui`, `/premium-ui`, `/mobile-review`, `/impeccable typeset|layout|clarify|harden`), strengths, then every finding in one table. End by asking which to fix first.
