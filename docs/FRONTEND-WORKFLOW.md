# Frontend workflow

How design and frontend work is done on Garnish with Claude Code: which skill for which job, the principles every change keeps, and the checks before it is done. What is installed and why: [TOOLING.md](TOOLING.md). The design system itself: [DESIGN.md](../DESIGN.md); the product: [PRODUCT.md](../PRODUCT.md); the code and every rule in detail: [CLAUDE.md](../CLAUDE.md).

## When rules disagree

1. What the owner asks for now.
2. The project's constraints in CLAUDE.md (server drawing, nine worlds, TR/EN, no brands, no personal data, the 0.8 design rules).
3. Accessibility and working behaviour.
4. The existing identity (DESIGN.md, each world's `world.css`).
5. A skill's recommendation.

A skill is advice from outside. When one calls Garnish's caps labels, eyebrows, ornaments, gradients in a world's wall or `·` separators "AI tells", it is wrong about this project: they are the worlds' typography. Say so in the report and move on.

## Which skill for which job

Pick one, at most two that do different things. Never run them all.

| The request | First choice | Also | Not |
| --- | --- | --- | --- |
| A review of a page's design ("bu sayfa nasıl?") | `/design-review` (runs `/impeccable critique`) | Unslop `/audit` for a pre-ship sweep | Hallmark audit (it judges against its own themes) |
| Make an existing page look finished | `/polish-ui` (runs `/impeccable polish`) | `/impeccable typeset`, `layout` for one aspect | Taste, Hallmark |
| A bigger improvement of one screen, same identity | `/premium-ui` | `emil-design-eng` for interaction details | a new visual direction |
| A brand-new surface (a page that does not exist yet) | `/design-direction` first (three directions), then build in the worlds' system | Taste or Hallmark only for ideas on a surface outside the worlds (e.g. a store landing page) | copying a theme into the site |
| A redesign of something existing | `/design-direction`, owner chooses, then build | `/impeccable shape` for the brief | starting to code before a choice |
| Interaction and micro-interactions (press, hover, sheet, toast) | `emil-design-eng` | `gestures`, `interrupt-ui`, `apple-design` | adding Motion without a reason |
| One new animation | Emil's `animate` | `choreograph` for several moving together | GSAP and Motion both |
| Review of existing motion | `/motion-review` (Emil's `review-animations`) | `animation-performance` when frames drop, `remove-animations` when it is too much | |
| A complex, scroll-linked or sequenced scene | evaluate GSAP vs Motion (TOOLING.md), owner approves the dependency | `choreograph` | Three.js unless 3D is the point |
| Real 3D | evaluate Three.js / React Three Fiber (TOOLING.md) | | SVG-first worlds stay the default |
| Line illustrations that answer the pointer | `hairline-create`, `hairline-adopt` (an SVG in) | redraw the result in the world's ink before it enters the site | |
| A component from a library | 21st.dev MCP (`search`, `get_component`), then rewrite it into the world UI kit | `pick-ui-library` only as information | pasting a library component as is; `generate` (paid) without asking |
| Phone layout and touch | `/mobile-review` | `mobile-native`, `/impeccable adapt` | |
| Layout shift, jumping content | `fix-layout-shift` | | |
| Edge cases (long names, Turkish İ, empty states) | `break-ui` | `/impeccable harden`, `onboard` | |
| Final check before a PR | `/quality-check` | Unslop `/audit`, `/impeccable audit` | |
| Record a decision the owner made | `learn-taste` (into DESIGN.md or CLAUDE.md) | `/impeccable document` to refresh DESIGN.md | |

## Principles

**Design.** Keep the brand: nine worlds, each a real place, the owner's logo. Intentional hierarchy: one thing leads each screen. Spacing and type from the tokens (DESIGN.md); never a font size under 0.75rem. Phone first (the bottom bar, the counter, wet hands). Nothing that looks generated: no gradient or glass for its own sake, no rounded card inside a rounded card, no layout repeated page after page, no decoration that means nothing; Garnish's ornaments mean their world. Contrast measured (`npm run design`). Real content: real drinks, real numbers, nothing invented. The same control looks the same across a page and the site. A direction fits its product; do not force every surface into one aesthetic.

**Motion.** Every animation has a job (feedback, orientation, a moment the owner asked for). Fast and interruptible beats elaborate. CSS for transitions and keyframes (as now); Motion for gesture-driven UI; GSAP for complex sequences; Three.js only when 3D adds something; one engine, not two. Everything respects `prefers-reduced-motion`. No scroll hijacking, no entrance animation on every block. No CSS `filter` on large animated layers; keep transitions at frame rate on a phone (`npm run smoke` measures them). Check touch and hover both: hover never carries the only path.

**Engineering.** Read the code before writing it; reuse what exists (`.btn`, `.chip`, `.input`, the world hooks, `CocktailCard`…). Small modules, no abstraction for one caller, no dependency without a reason recorded in TOOLING.md. TypeScript stays strict. Never a secret in code, config or chat. Do not break what works: server drawing (the first render equals the server's), every world, both languages. Run the checks; never say a check passed without running it.

## The checks before a change is done

`npm run lint` · `npm test` · `npm run build` · `npx next start -p 3100` then `npm run smoke` (`-- --quick` for a short pass) · after any visual change `npm run design` (narrowed with `--world --page`) and screenshots at 390 and 1280 (more widths for layout work: 375, 768, 1024, 1440). A refactor that should change nothing: `npm run style-diff`. `/quality-check` runs these in order and reports what it could not run.

## From the iPad

Everything above runs in the cloud session; the iPad only talks to it.
- Open a session on this repository in the Claude app (Code). The skills, commands and checks come with the repository.
- Type a command at the start of a message: `/design-review /bar`, `/polish-ui ana sayfa`, `/mobile-review /cocktails/negroni`, `/quality-check`. Plain Turkish works too ("Barım sayfasını telefonda incele"); Claude picks the skill from the table above.
- In a fresh session Taste and Hallmark are not there until `bash scripts/fetch-skills.sh` runs; ask Claude ("Taste'i indir").
- The first time a session meets `.mcp.json` it asks to connect `21st` and `unslop`: allow both. The 21st.dev key goes through the secure form (TOOLING.md), never into chat.
- Screenshots come back in the chat; open them to judge with your own eyes. Merge on GitHub as always; Vercel deploys `main`.
