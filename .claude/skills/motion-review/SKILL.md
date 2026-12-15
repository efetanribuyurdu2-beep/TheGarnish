---
name: motion-review
description: Review Garnish's animations and transitions (purpose, easing, timing, interruptibility, feedback, reduced motion, frame rate on phones) and return prioritized fixes. Read-only unless asked. Use for "animasyonları incele", "geçişler nasıl", "motion review <page or component>".
argument-hint: "<page, component or 'all'>"
---

# /motion-review

1. **Find the motion** in scope: CSS `@keyframes`, `transition`, `animation` in `src/app/globals.css` and `src/core/worlds/*/world.css`, `WorldTransition.tsx`, `WorldBackdrop.tsx`, the garland and snow (`Season`, `NewYear`), the fireworks canvas, the guide's timer, the stamp toast, `PourFx`.
2. **Review with Emil Kowalski's skills**: `review-animations` for one component or diff, `improve-animations` for the whole codebase; `animation-performance` for dropped frames, `interrupt-ui` for jumps and blocked clicks, `remove-animations` when it is too much. Use the one that fits; do not run all of them.
3. **Garnish's own rules** (CLAUDE.md "Worlds & transitions"): no CSS `filter` on large or many animated layers, shadows baked into SVG, cover 750 ms → swap → reveal 1050 ms, sounds timed to the cover, everything skipped under `prefers-reduced-motion`, the daylight layer and garland hidden during a transition.
4. **Measure, do not guess**: with a server on :3100, `npm run smoke` reports each world transition's frame rate; record a Playwright trace or `requestAnimationFrame` timings at 390 with 4× CPU slowdown for anything else. Check reduced motion with `page.emulateMedia({ reducedMotion: 'reduce' })`.
5. **Report in Turkish**: each finding with where, what is wrong (purpose, curve, duration, interruptibility, cost), the exact fix (property, easing, ms), severity. Ask before changing anything.
