---
name: design-direction
description: Before a major redesign or a new surface, propose three genuinely different visual and structural directions for the owner to choose from, each grounded in Garnish's product and worlds, with a quick visual for each. No implementation until one is chosen. Use for "yeniden tasarla", "yeni sayfa tasarımı", "yön öner".
argument-hint: "<surface or page> [goal]"
---

# /design-direction

1. **Brief first**: what the surface is for, who uses it (`PRODUCT.md` Users: first-timers, home makers, experienced home bartenders), what must stay (the nine worlds, the logo, server drawing, TR/EN, no brands, no personal data), what success looks like. If a brief is missing, use `/impeccable shape` to write one; ask the owner at most three questions.
2. **Three directions that differ in structure, not only colour.** For each:
   - a name and one sentence of intent;
   - the layout idea and what leads the screen (phone first);
   - how it lives in the worlds (what each world redraws; Maison and one contrasting world as examples);
   - type, motion (with its purpose) and interaction ideas;
   - risk and cost (new dependency? content needed? effort);
   - who it serves best.
   For a surface inside the site, all three stay in the worlds' system. For a surface outside it (e.g. a store landing page), Taste or Hallmark may supply one direction; say so.
3. **Make each visible**: a self-contained HTML sketch per direction in the scratchpad (not in `src/`), screenshotted at 390 and 1280, sent to the owner. Static is fine.
4. **Ask the owner to choose** (AskUserQuestion, three options plus mixing). Record the choice and its reason in the brief.
5. Only then build, with `/premium-ui` or the Impeccable new-work flow, and run `/quality-check`.
