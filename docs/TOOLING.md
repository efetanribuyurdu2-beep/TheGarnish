# Tooling: design skills, MCP and libraries

What is installed for AI-assisted frontend work, where it came from, and what was decided against. Set up in December 2026, on the branch `claude/frontend-tooling`. How to use it day to day: [FRONTEND-WORKFLOW.md](FRONTEND-WORKFLOW.md).

## Skills in `.claude/skills/`

Project-level: every Claude Code session opened on this repository sees them (in the iPad app, the web and the terminal alike). Each was read before it was copied; none runs anything on install.

| Skill (command) | Source | Licence | In the repo |
| --- | --- | --- | --- |
| `impeccable` (`/impeccable critique`, `polish`, `audit`, `adapt`, `typeset`, `layout`, `animate`, `document`…) | impeccable.style, installed by its own setup | Apache 2.0 | yes (its hooks in `.claude/settings.json`, its config in `.impeccable/config.json`) |
| Emil Kowalski's design engineering: `emil-design-eng`, `animate`, `review-animations`, `improve-animations`, `find-animation-opportunities`, `remove-animations`, `choreograph`, `interrupt-ui`, `animation-performance`, `animation-vocabulary`, `gestures`, `mobile-native`, `apple-design`, `fix-layout-shift`, `break-ui`, `prototype`, `learn-taste`, `pick-ui-library`, `ask-sonner`, `ask-emil` | github.com/emilkowalski/skills @ 8660ace | MIT (copy in each folder) | yes, 20 folders (540 KB) |
| Unslop: `audit` (`/audit`, "unslop this") | github.com/0design/unslop-skill @ 12a35cc | MIT; rule texts CC BY 4.0 (`LICENSE-RULES.md`, `CREDITS.md`, `LICENSES/`) | yes (300 KB) |
| Hairline: `hairline-create`, `hairline-adopt` | github.com/lucasmarkes/hairline @ 034f4bf | MIT | yes (190 KB) |
| Taste: `design-taste-frontend` | github.com/Leonxlnx/taste-skill @ 952435f | MIT; photos and icons credited in its `credits.json` files | **no**: fetched by `bash scripts/fetch-skills.sh` (40 MB) |
| Hallmark: `hallmark` (`/hallmark redesign <path>`, `/hallmark audit <path>`) | github.com/Nutlope/hallmark @ 04977e1 | MIT | **no**: fetched by `bash scripts/fetch-skills.sh` (7 MB) |

Left out on purpose: Emil's `write-swift` and `animate-expo` (Swift and React Native; this is a Next.js site and the app will be a Capacitor shell around it). `ask-emil` still names them; ignore those two.

**Why Taste and Hallmark are fetched, not committed.** Taste carries 12 MB of photographs, 6 MB of 3D renders and 6 MB of icon sets; with Hallmark it would make the repository's history five times larger, for every clone (Vercel, each cloud session). `scripts/fetch-skills.sh` takes only their `skills/<folder>` and `LICENSE` at the pinned commit, checks the commit, executes nothing it downloads, and the two folders are git-ignored. In a fresh cloud session run it once (or ask Claude to); a skill that appears mid-session is picked up at once. To update a pin: read the new commit, change the SHA in the script, run it with `--force`.

**How they were installed.** The official installers were not used: Taste's `install.sh` and the `npx skills` / `claude plugin` routes link into `~/.claude` (global, gone with the container), and `/plugin` is not available in cloud sessions. The skill folders were copied as the repositories ship them, with each repository's licence beside them.

## Name clashes and overlaps

- No folder name clashes. Unslop's skill is called `audit`, Impeccable's audit is `/impeccable audit`: say which one.
- Emil's `animate` (build one animation) and `/impeccable animate` (add purposeful motion to a page) overlap; [FRONTEND-WORKFLOW.md](FRONTEND-WORKFLOW.md) routes between them.
- Hallmark and Taste each want to build pages in their own catalogue of themes. Garnish already has its nine worlds: both are only for a brand-new surface, and Hallmark itself refuses an existing design unless named.
- Unslop flags "tracked-capital labels" and Hallmark "the eyebrow above every heading": Garnish's caps labels and eyebrows are the worlds' deliberate typography (see DESIGN.md). Report them as false positives, do not "fix" them.

## MCP servers (`.mcp.json`)

| Server | What | Status |
| --- | --- | --- |
| `21st` | 21st.dev's official MCP, `https://21st.dev/api/mcp` (streamable HTTP; the old `@21st-dev/magic` npm package is now only a proxy to it) | declared; needs the owner's free API key (below) |
| `unslop` | Unslop's rule canon, `https://oleg.design/unslop/mcp` (read-only resources, no tools), as its own plugin declares it | declared, no key |

Claude Code asks once per project before it connects servers from `.mcp.json`; approve both.

**21st.dev key.** The key is never in the repository: `.mcp.json` sends `${API_KEY_21ST:-proxy-injected}`, and in cloud sessions the environment's network proxy puts the real key into requests to 21st.dev. From the iPad: sign in at 21st.dev/mcp, create a key, then in a session say "21st.dev anahtarını ekle": Claude opens the secure form (host `21st.dev`, header `x-api-key`), you paste the key there, never in chat. Or in the Claude app: the environment's settings → network secrets. Free plan: search is free, 2 component-code retrievals a day; the `generate` tools need the paid "Builder + AI" plan. Claude asks before anything that spends credits.

**Network.** The cloud environment allows `21st.dev`, `docs.21st.dev`, `oleg.design` and `impeccable.style` (added for this setup); npm and GitHub were already reachable.

## Libraries: evaluated, none installed

The site's dependencies stay `next`, `react`, `react-dom`. Motion today is CSS (keyframes and transitions, the nine world transitions, the garland, snow), one canvas (New Year's fireworks), Web Audio for sound, and `requestAnimationFrame` for the guide's timer. Nothing requested yet needs more.

| Library | Verdict | When it would earn its place |
| --- | --- | --- |
| GSAP + ScrollTrigger | not now | a sequenced, scrubbable scene CSS cannot express (e.g. a 1.8 Kadehler 2.0 glass that builds layer by layer as you scroll). One engine only: if GSAP comes, Motion does not. Its licence is free for this use since 2025 (check the current terms before adding). |
| Motion (formerly Framer Motion) | not now | gesture-driven UI that must track the finger and spring (a Capacitor sheet, drag to reorder the shopping list). ~30 KB for its React API; `motion/mini` is smaller. Prefer it over GSAP for UI; never both. |
| Three.js / React Three Fiber / Drei | not now | a real 3D object the visitor turns (a bottle in the Atelier). The worlds are SVG by design; R3F would add ~150 KB+ and a canvas per page. |
| Astryx (Meta) | not adopted | a design system (React 19, StyleX, 150+ components) for products without one. Garnish has its own per-world UI kit; adopting it would be the migration this setup was told not to do. |
| `@lucasmarkes/hairline` | not now | isometric line figures that answer the pointer. The `hairline-create` skill hands over a self-contained HTML file, so a figure can be tried without the package; drawing it into the site would still need it redrawn in the world's ink. Its scripts install `playwright-core` into their own cache when they render (Chromium is already here). |

Before adding any of them: say which feature needs it, measure the bundle (`npm run build` prints the route sizes), keep `prefers-reduced-motion`, and record the decision here.
