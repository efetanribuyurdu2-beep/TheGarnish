---
name: mobile-review
description: Review a Garnish page on phones: layout and responsiveness, touch targets, overflow, the bottom tab bar and back button, safe areas, text size, sticky elements, gestures and one-handed use at the counter. Read-only unless asked. Use for "telefonda incele", "mobil", "mobile review <page>".
argument-hint: "<page or route>"
---

# /mobile-review

1. **Open it like a phone**: a production server on :3100; Playwright with `devices['iPhone 13']` (or 375×812 and 390×844), plus 768 and 1024 for tablets; seed a visitor (localStorage `garnish:prefs:v1` + the `garnish` cookie, as `scripts/design-audit.mjs`) in three worlds with different display faces. Also an empty visitor (first visit).
2. **Check**, with numbers:
   - horizontal overflow (`document.documentElement.scrollWidth > innerWidth`), grid children with scrollers have `min-width: 0`;
   - touch targets ≥ 44×44 px and ≥ 8 px apart; the primary action reachable with a thumb;
   - text: nothing under 12 px, running text ≥ 14 px (`npm run design -- --page <route>`);
   - the header fits at 390 (CLAUDE.md "No tabs in the header"), the bottom bar (`TabBar`) and the back button (`BackButton`, back vs up), fixed elements above the bar (`--tabbar-h`, `--safe-bottom`), `env(safe-area-inset-*)`;
   - where the page's payoff sits (how many screens down);
   - inputs ≥ 16 px (no zoom on focus), hover-only paths, sticky hover, long-press, swipe (`EdgeSwipe`, Guided Making);
   - Turkish and long names wrapping (`break-ui` for worst-case content).
3. **Use** `mobile-native` for the phone-specific fixes and `/impeccable adapt` for layout adaptation; do not run a third method.
4. **Report in Turkish** with screenshots at 390 (and the other widths where it differs), each finding with its element, measurement and fix. Ask before editing.
