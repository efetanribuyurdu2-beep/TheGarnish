---
name: premium-ui
description: Raise one Garnish screen to a finished, luxurious level (hierarchy, composition, type, interaction detail, motion with a purpose) while keeping its functionality and the nine worlds' identity. Bigger than /polish-ui, smaller than a redesign. Use for "daha lüks yap", "premium hissettir", "bu ekranı geliştir".
argument-hint: "<page or component> [what feels wrong]"
---

# /premium-ui

1. **Understand before touching**: read the screen's code, `PRODUCT.md`, `DESIGN.md`, and look at it at 390 and 1280 in at least three worlds. Write down in two or three lines what the screen is for and what should lead it.
2. **Diagnose with one review**: `/impeccable critique` on the target (or reuse a recent one in `.impeccable/critique/`). Pick the 3–6 changes that most raise it; skip the rest.
3. **Choose the skill per change** (docs/FRONTEND-WORKFLOW.md), at most two besides Impeccable:
   - hierarchy, layout, type: `/impeccable layout`, `typeset`, `clarify`, `distill`;
   - press, hover, sheets, toasts: `emil-design-eng`, `gestures`, `interrupt-ui`;
   - motion: Emil's `animate` / `choreograph`, CSS first; a library only after the owner approves it (docs/TOOLING.md).
   Never Taste or Hallmark here: they replace an identity, and Garnish keeps its own.
4. **If the improvement needs a new layout concept**, stop and run `/design-direction` so the owner chooses.
5. **Build it in every world**: shared CSS reads tokens; each world's idiom goes in its `world.css`. Keep server drawing, TR/EN, Turkish casing, reduced motion, no brand names.
6. **Check**: as `/quality-check` (lint, tests, build, smoke, `npm run design` for the page, screenshots 390/1280 in three worlds plus the transition fps if motion changed).
7. **Report in Turkish** with before/after screenshots and what was deliberately not changed.
