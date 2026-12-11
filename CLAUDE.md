# GARNISH · Cocktail Worlds: project notes

Read this first. It is the hand-off for any new session.

## Owner & working style
- The owner writes in **Turkish**. Reply in Turkish, keep the site bilingual (TR/EN).
- Taste: **luxury**, immersive, crafted. Avoid anything that looks cheap or flat; every world must *feel* like a real place.
- Workflow: develop on a branch, push, open a PR; the owner merges on GitHub and **Vercel** auto-deploys `main`.
- Always verify: `npm run lint`, `npm test`, `npm run build`, `npx next start -p 3100`, then `npm run smoke` (every page × every world × phone and desktop: console errors, overflow, dotted İ in names, transition fps; `-- --quick` for a short pass) and Playwright screenshots (Chromium is preinstalled).

## Stack
Next.js 16 (App Router) + React 19 + TypeScript. No UI library, no image files: **every visual is hand-written inline SVG**.
Preferences (world, palette, lang, favourites, bar, creations) live in `localStorage` (`garnish:prefs:v1`); world, palette, lang and 0% also in the `garnish` cookie, so **every page is drawn on the server** in the visitor's world and language (see "Server drawing" below).
Fonts load from Google Fonts **per world** (`src/lib/fonts.ts`, linked by `WorldAssets`). Every display font must have the **latin-ext** subset (ğ ş ı İ); check before adding one, and add it to `WORLD_FONTS` (`tests/serverDraw.test.mjs` fails otherwise).

```
npm install · npm run dev · npm run build · npm run lint (tsc) · npm test · npm run smoke (needs a server on :3100)
```

**Tests & CI.** `tests/*.test.mjs` run in plain Node 22 (`node --test`; type stripping loads the app's TypeScript, `tests/support/alias.mjs` resolves `@/` and extensionless imports, so only modules without JSX can be tested this way): data integrity (ids, parts, garnishes, families, the book's pages and leaves), the 0% stand-ins, `analyse()` against Dave Arnold's measured Daiquiri, share codes round trip and refusals, the weekly secret, the bottom bar's tabs and the back button's trail, the season windows, the boot script (run in `node:vm`) and the season's drinks, the preferences cookie and its boot script, each world's fonts and theme file, the recipe data. `.github/workflows/ci.yml` runs on every pull request and push to main: types, unit tests, build, then `npm run smoke -- --quick` against `next start` (Playwright 1.63.0 installed in CI only, `--no-save`: locally the preinstalled one is used).

## Map of the code
| Path | What |
| --- | --- |
| `src/lib/types.ts` | All shared types: `WorldId`, `Ingredient`, `Cocktail`, `Glass`, `Method`, `Ice`, `Root`, `Mood`, `BottleShape` |
| `src/data/worlds.ts` | 9 worlds: name, tagline, intro, collection name, bar name, bartender greeting, Jazz password |
| `src/data/ingredients.ts` | 61 base ingredients (full prose) + merge with `ingredientsMore.ts` (151 compact rows, incl. 18 `zero-*` alcohol-free stand-ins) = **212** |
| `src/data/cocktails.ts` | 97 cocktails (21 classics `world:"all"`, 3 of them alcohol-free, + signatures per world incl. 2 alcohol-free each, + 10 season drinks from `seasonDrinks.ts`), garnishes, 6 families (ROOTS), moods. A classic is `isClassic(c)` (`world:"all"` and no `season`), never `world === "all"` alone |
| `src/lib/balance.ts` | Drink maths: dilution (Dave Arnold formulas), final ABV, sugar/acid balance, kcal, colour mixing, tips |
| `src/lib/catalog.ts` | `visibleCocktails(world, creations)` (classics + world signatures + own creations), `findCocktail`, `childrenOf` |
| `src/lib/scripts.ts` | Script echoes (runes, Old Turkic, Greek) used by `<Echo>` |
| `src/lib/themeKit.ts` | Per-world SVG motifs → CSS vars (`--band --bandV --track --thumb --c-tl.. --emblem --counter --wall`), served as static files `/theme/<id>.css` and `/theme/all.css` (`src/app/theme/[file]/route.ts`, `?v=themeVersion()`, cached for a year) |
| `src/lib/prefsCookie.ts`, `serverPrefs.ts`, `siteUrl.ts` | **Server drawing** (roadmap 0.4). The `garnish` cookie = `world.palette.lang.zero` (`riviera.noir.en.0`, `-` = no world yet); `shownNow()` reads it on the server (no cookie: world null → the gate, language from Accept-Language, English unless Turkish comes first). The root layout draws `<html data-world data-palette lang data-shown>` and hands it to `PrefsProvider initial`, so the first render equals the server's HTML; localStorage fills in the rest after (`ready`). `PrefsProvider` writes the cookie on every change; `COOKIE_BOOT` (boot script) writes it for visitors who only have localStorage and, when the page was drawn for other prefs, reloads once (per value, only if the cookie stuck; it keeps how the visitor came in `garnish:nav` for the back button's trail). `pageMeta(href)`: a page's title and description in the visitor's language from its menu line (`src/lib/pages.ts`, used by the small `layout.tsx` in each page folder) |
| `src/lib/fonts.ts`, `src/components/WorldAssets.tsx` | Per-world assets: `fontsHref([world])` (brand + body + `WORLD_FONTS[world]`), `namesHref()` (the nine display faces cut to the worlds' names with Google's `text=`, for the gate, `/worlds`, the passport), the theme files. `WorldAssets` renders them as React 19 `<link rel="stylesheet" precedence>` (hoisted, deduped, kept): Shell links the current world, the next one while a transition plays, and everything on the pages that show every world (`EVERY`: there `all.css` stands in for the world files, and once the page is idle every world's font stylesheet is prefetched, so a journey from `/worlds` never waits on the network). Before: one 755 KB font stylesheet (182 KB compressed, the Japanese families) and 135 KB of inline theme on every page |
| `src/lib/recipeData.ts`, `src/app/sitemap.ts`, `robots.ts` | Google: schema.org `Recipe` JSON-LD on every drink page (ingredients, steps with garnish, calories, time, the share card as image; no ratings), titles and descriptions in the visitor's language, canonical URLs, a sitemap of the menu's pages, 97 drinks and 212 ingredients |
| `src/lib/music.ts` | Generative Web Audio music per world (no files): "Dünyanın kendi müziği" and the fallback when Spotify is unavailable |
| `src/lib/audio.ts` | `unlockAudio(ctx)`: makes Web Audio sound on iPhone (silent switch → `navigator.audioSession.type = "playback"`, silent `<audio>` on older iOS) and resumes "suspended"/"interrupted" contexts on any tap. Every AudioContext (music, sfx) goes through it |
| `src/lib/menuPdf.tsx`, `pdf.ts`, `/api/menu` | "PDF menü indir" on `/collection`: the saved drinks as a world-styled A4 PDF made on the server (next/og pages → tiny PNG→PDF writer). `window.print()` stays as "Yazdır" but does nothing in phone in-app browsers |
| `src/lib/ui.ts` | UI translations, method steps, glass/ice labels, `WORLD_VESSELS`, `SPECIAL_VESSELS` |
| `src/lib/prefs.tsx` | Prefs context: `t()`, `pick()`, `openGate()`, `zero` (alcohol-free mode); `initial` from the server, `ready` once localStorage is read, `serverSeason` (useSeason's first value) |
| `src/lib/zero.ts` | Alcohol-free: `MAP` of every alcoholic ingredient → zero-proof stand-in(s), `toZero()`, `pour(c, zero)`, `isZeroCocktail()` |
| `src/components/Shell.tsx` | Header: back button, GARNISH logo (opens the menu), 0% pill, music, TR/EN, globe pill to `/worlds`, menu button; the phone's bottom bar; footer. All of it in `.site` (`display: contents`), drawn on the server for every visitor; while the gate is open it is hidden (`.site.gated`), not left out. `MINE` pages (Journal, My Bar, collection, passport, party) keep everything under the title hidden until localStorage is read (`main[data-mine]:not([data-ready])`), so they never say "nothing saved yet" for a moment |
| `src/lib/nav.ts`, `useTrail.ts`, `src/components/BackButton.tsx`, `TabBar.tsx` | **Navigation** (roadmap 0.3). `TABS`: the phone's bottom bar (≤760px) Keşfet `/` · Tarifler `/cocktails` · Atölye `/atelier` · Barım `/bar` · Defter `/defter`; `tabOf(path)` marks the tab a page belongs to (`/book`, `/lineage`, `/season`, `/r` → Tarifler; `/party` → Barım; `/collection`, `/passport` → Defter; the rest Keşfet). The band of the world runs along its top edge, the tab you are in wears `--ui-nav`. **Back button** left of the logo on every page but home (`BackGlyph`: a "‹" drawn per world: Deco octagon, kilim steps in a diamond, orbit, marquee bulbs, brush stroke in a hanko, riveted ring and triangle, bamboo, ice crystal in a hexagon, majolica tile); on a phone a tab's own page has none (the bar is its way out). It goes **back** when the page before in this tab was ours, else **up** to `parentOf(path)` (a drink → `/cocktails`, an ingredient → `/cellar`, else `/`): `useTrail()` keeps the tab's trail in sessionStorage (`garnish:trail`; `step()` pushes, a popstate to the previous page pops, a fresh visit from outside starts over, a reload keeps it; going up resets it so back never loops). `EdgeSwipe`: in an iPhone home-screen app (no browser gesture) a drag from the left edge brings the "‹" in and goes back past 90 px. `viewport-fit=cover` + `env(safe-area-inset-*)` on the header, main, bar and menu ("NAVIGATION" in globals.css). Tests: `tests/nav.test.mjs`; the smoke checks back/up and the bar in the browser |
| `src/app/defter/page.tsx` | **Defter** (the Journal tab): a ledger (saved, signatures, stamps n/27, badges and seals), saved drinks, own signatures, season badges, secret seals and the latest passport stamps, with the way to the printed menu (`/collection`) and the passport. The Palate Journal (1.4) writes its entries here |
| `src/components/GarnishMenu.tsx` | Every page (`GROUPS` in `src/lib/pages.ts`) in one panel, opened from the logo or the menu button (the owner did not want a row of tabs). Three groups (Bar, Keşif, Yolculuk), headed by the world's bar and greeting, world band down the edge; on phones it also holds TR/EN and Maison's palette |
| `src/components/CocktailCard.tsx` | Cocktail card + `formatAmount()` (ml, dashes, "a handful", "top") |
| `src/components/Logo.tsx`, `Ornament.tsx`, `FlavorRadar.tsx`, `Echo.tsx` | Logo, dividers, 6-axis taste radar, script echo |
| `src/components/MusicButton.tsx`, `src/lib/spotify.ts` | World instrument icon. Two sources, chosen in its panel and remembered (`garnish:music-source`): the owner's Spotify playlist per world (`PLAYLISTS`, official iFrame API, no key; full tracks only for listeners signed in to Spotify, previews otherwise; the owner's Premium does not extend to visitors) or "Dünyanın kendi müziği" (`music.ts`, generated, royalty-free, offline). First tap plays, a tap while playing reopens the panel, the next stops; the panel is hidden, never unmounted, so music goes on; the playlist follows the world. Spotify unreachable → generated music. Never download, mix or re-stream Spotify audio |
| `src/components/PassportStamp.tsx`, `StampToast.tsx` | Passport stamp art (`INK` per world) and the "new stamp" toast |
| `src/components/GlassArt.tsx`, `glassSvg.tsx` | Realistic glassware + world vessels; world-specific glass craft. `toddy`: a handled glass with steam for hot drinks; a hot drink (`isHot(c)`: the toddy glass or `hot: true`, as Glögg) says "no ice, served hot" and gets warm-glass steps (`stepsFor()` in ui.ts, which also gives a chilled glass, not ice, to built drinks without ice), and the party planner heats it in a pan. The drawing (`GlassSvg`) is hook-free in `glassSvg.tsx` so the server can render it into share cards; `GlassArt` is the client wrapper |
| `src/lib/share.ts`, `card.tsx`, `svgString.ts` | Recipe sharing: share codes (`shareCode`/`readShare`), the world-styled card image (next/og), React SVG → string |
| `src/components/SharePanel.tsx` | "Paylaş" sheet on the cocktail page: card preview, landscape/portrait, copy link, native share, download PNG, WhatsApp, X |
| `src/lib/party.ts`, `src/app/party/page.tsx` | Party planner: drinks per guest/hour, batch per method (stir pre-diluted, shake citrus same day, egg/cream/mint per glass, bubbles at serving), shopping list in bottles/fruit/packs with a 10% margin (owned items from `prefs.bar` last), ice, garnishes, timeline. Plan saved in `prefs.party` |
| `src/lib/secret.ts`, `src/app/secret/page.tsx`, `SecretSeal.tsx` | Haftanın Gizli Malzemesi: one ingredient per ISO week from `POOL` (same for everyone), three clues in a wax-sealed envelope ("Mührü kır"), then the bottle, notes, drinks with it and the task: save an Atelier signature containing it → `sealSecret(week, id)` stores `prefs.secrets[week]` (separate from the 27 passport stamps; shown on the passport's "Gizli malzeme mühürleri" page, `#seals`). The Atelier marks the bottle on its shelf; the home page has a teaser |
| `src/lib/daytime.ts`, `useDaytime.ts` | Time-of-day worlds: local hour → `dawn/day/dusk/night` on `<html data-time>` (boot script before paint, then `usePhase()` every 5 min). One still `.daylight` layer over the backdrop lights each world for the hour ("TIME OF DAY" in globals.css: no animation, no filter); it is hidden (`.off`) while a world transition plays, which kept the transition fps unchanged. Home greets with `GREETING` + `HOUR_LINE[world][phase]` |
| `src/lib/seasons.ts`, `useSeason.ts`, `src/data/seasonDrinks.ts`, `src/components/Season.tsx`, `src/app/season` | **Season layer** (roadmap 0.2). `SEASONS`: window (month/day, may cross New Year), name, tagline, intro, the host's line per world, the badge task, a Japanese title for Sakura's menu. `SEASON_BOOT` (in layout's boot script, before paint) sets `<html data-season>` from the visitor's date; `?mevsim=<id>` (or `?season=`) previews one for the tab (sessionStorage `garnish:season`), `?mevsim=yok` turns it off. `useSeason()` reads it. Over every world: a garland under the header (`SeasonLayer` in Shell: wire, twinkling bulbs, the world's emblem hanging from the outer swags on wide screens; hidden during a world transition, fps unchanged), coloured only by the world's tokens (`--accent --accent2 --ink --emblem`), so a season is one design, not nine ("SEASONS" in globals.css). Drinks are ordinary cocktails with `world:"all"` and `season`: first section of every world menu while the season is on (Sakura names in `JA`), a `badge season` on cards, the eyebrow on the drink page and share card, always reachable by address and search. `/season` (in the Garnish menu only while on): the poster (drawn frame, garland, fireworks, the world's bar and type), the host's line, the badge task, the menu. The badge: adding a season drink to the collection while its season is on → `prefs.badges["yilbasi-2027"]` (`badgeKey`, the year the season ends in) and a toast. **Yılbaşı** (1 Dec – 1 Jan): Nar Royale, Champagne Cocktail, Sıcak Şarap, Çaylı Toddy, Büyük İkramiye, Geri Sayım, Kar Tanesi + 0%: Mandalina Gazozu, Tarçınlı Elma, Kış Işıltısı; all pass the engine's balance check (`tests/seasons.test.mjs`). Adding a season: a row in `SEASONS` (and `SeasonId`), its drinks with `season`, the poster's motif if it is not New Year's. Site only for now: Venue's core copy has neither the season drinks, the mandarin nor the toddy glass (until 1.1) |
| `src/lib/why.ts` | "Neden işe yarıyor?" on cocktail pages: each ingredient's role (base, modifier, sour, sweet, texture, accent, lengthener) as a proportion bar, then the family frame, sugar/acid ratio, dilution by method, final volume/ABV, bitters and peel oils, all from `analyse()` |
| `public/sw.js`, `src/components/Offline.tsx`, `src/app/offline`, `manifest.ts`, `pwa-icon/[size]` | Offline/PWA: service worker (pages network-first 3 s → last copy → `/offline`; `/_next/static`, `/theme/*.css`, icons and Google Fonts cache-first; `/api/*` network only; precaching also keeps each page's theme and font stylesheets), registered in production by `useOnline()` in Shell, which also shows an "offline" strip. "Çevrimdışı için hazırla" at the foot of the Garnish menu precaches every page (main pages, 97 cocktails, 212 ingredients) with progress. Manifest + icons drawn from the logo via next/og (static). Bump `VERSION` in sw.js to drop old caches |
| `src/components/Bottle.tsx` | 13 bottle silhouettes (by ingredient `shape`) × world label/cap styling |
| `src/components/BalanceGauge.tsx` | Balance dial, a different design per world |
| `src/components/WorldBackdrop.tsx` | Animated world backgrounds |
| `src/components/WorldTransition.tsx` | Themed cover/reveal animation per world, played by `travel()` |
| `src/components/WorldGate.tsx` | Entry: age check, world choice, Maison palette, Jazz speakeasy password |
| `src/components/games/*` | One mini game per world; `common.tsx` has `GameFrame`, `useBest` (best score + master stamp), `shuffle` |
| `src/app/globals.css` | World tokens `[data-world]`, all styling (theme-kit section, shelves, gauges, games at the end) |

## Worlds (each restyles everything)
| World | Look | Bar (Atelier) | Vessels | Gauge | Music icon | Game |
| --- | --- | --- | --- | --- | --- | --- |
| Maison (3 palettes: noir, midnight, bordeaux) | Art Deco, black marble, gold | Le Grand Bar | coupe, Nick&Nora, flute | Deco sunburst | mini piano | Bartender's Riddles |
| Anatolia | kilim (deep madder red, woven), çini, nazar, tulip (Les Benjamins mood) | Garnish Meyhanesi | zarflı fincan, istikan, rakı glass | çini plate | darbuka | Nazar Memory |
| Cosmos | stars, nebula, constellations | Orbital Lounge | orb glass | radar | satellite dish | Constellation (one-stroke) |
| Jazz Bar | 1920s speakeasy, piano keys, vinyl, mahogany & brass. Password **BEES KNEES** | The Blind Tiger | teacup | VU meter | vinyl | Piano memory |
| Sakura | seigaiha, kumiko, kintsugi, shoji, hinoki, tategaki, karesansui | Bar Hanami 花見 | ochoko, masu | sensu fan | fūrin | Kintsugi |
| Alchemist | alchemy glyphs, parchment, brass | The Apothecary | beaker, flask | astrolabe | music box | Secret Elixir (mastermind) |
| Tiki | tapa, bamboo, palm leaves, torches | The Lagoon Hut | coconut, pineapple, tiki mug | rope dial | ukulele | Fruit Rain |
| Boreal (Scandinavia + Russia) | aurora, snow, pine ridge, Selbu star, Gzhel blue, birch bark; fonts Ruslan Display + Jost | Aurora Hall | frosted ryumka, birch kuksa, glass of ice | frosted compass | kantele | Frozen Lake (ice-slide, BFS-checked levels) |
| Riviera (French cellars, Italian/Greek gardens) | meander, vine & grapes, lemons, majolica, cellar brick vault, wax-sealed bottles; fonts Aboreto + Lora | La Cave Riviera | wine glass, kylix, terracotta cup | sundial | mandolin | Majolica (sliding tile 3×3 / 4×4) |

## World UI kit
`globals.css` → "WORLD UI KIT" (end of file): buttons (`.btn`, `.btn.ghost`), `.chip`, `.input`, nav underline, eyebrow glyph, scrollbar, focus ring and selection are drawn differently per world (Maison gilded double rule, Anatolia madder red with gold thread and kilim nav band, Cosmos neon pill, Jazz brass marquee and ticket-stub chips, Sakura vermilion hanko and brush stroke, Alchemist riveted brass and apothecary-label chips, Tiki bamboo with rope underline, Boreal frosted ice with aurora line, Riviera majolica tile with cobalt). Shared hooks: `--ui-thumb --ui-nav --ui-nav-h --ui-eyebrow --ui-field-focus`. New controls should use these classes so they follow the world.

## Typography
The owner found the first fonts generic ("AI-looking"). Each world now has a characterful display font (`--font-display`) and a readable `--font-prose` for long italic text (story, greeting, tips):
| World | Display | Prose |
| --- | --- | --- |
| Maison | Bodoni Moda | (display) |
| Anatolia | Aref Ruqaa (Ottoman ruqʿa calligraphy) | (display) |
| Cosmos | Syncopate | Exo 2 |
| Jazz | Limelight | Poiret One |
| Sakura | Zen Antique | (display) |
| Alchemist | Grenze Gotisch | (display) |
| Tiki | Kavoon | Karla |
| Boreal | Ruslan Display (Old Russian) | Forum |
| Riviera | Aboreto (caps only) | Lora |
The logo wordmark and nav brand use a fixed `--font-brand` (Cormorant Garamond) so the owner's logo never changes.
**Script echoes** (`src/lib/scripts.ts`, `<Echo>`): page titles are repeated letter by letter in Elder Futhark runes (Boreal), Old Turkic / Orkhon, right to left (Anatolia) and Greek capitals (Riviera).

## Worlds & transitions
- `/worlds` is the world switcher: one "portal" card per world (its wall, band, emblem, font). Maison asks for the palette and Jazz for the password inside the card; once the password is right `prefs.jazzKey` remembers it. `/worlds#id` opens a card (used by the passport and cocktail pages). The globe pill in the header links here at every screen size.
- Always change worlds with `travel(id, patch)` from prefs, never `set({ world })`: it plays `WorldTransition` (cover 750 ms → world swaps → reveal 1050 ms). Boreal blizzard, Sakura petal storm, Anatolia kilim curtains + nazar, Jazz velvet curtains, Riviera shutters, Cosmos light-speed, Maison golden fan, Alchemist smoke + glyphs, Tiki palm fronds. Skipped under `prefers-reduced-motion`.
- **Transition sounds** (`src/lib/sfx.ts`): one Web Audio cue per world, timed to the cover (0–0.75 s) and reveal. Maison glass arpeggio + champagne chord, Anatolia cloth + darbuka, Cosmos warp, Jazz velvet + Dm9 piano, Sakura wind + fūrin + koto, Alchemist bubbles + gong, Tiki rustle + log drum + ukulele, Boreal blizzard + ice chimes, Riviera shutter clacks + mandolin. Played from `travel()` when `prefs.sfx` (default on), independent of the music; `SfxToggle` on `/worlds` and the gate. `LEVEL` trims each cue to the same loudness (measured with an OfflineAudioContext; keep RMS ≈ 0.014 when changing a cue).
- Keep transitions light: no CSS `filter` (blur, drop-shadow) on large or many animated layers (it froze the Alchemist smoke and halved Tiki's frame rate); bake shadows into the SVG instead.

## Cocktail Passport (`/passport`)
- 3 stamps per world in `prefs.stamps` (`"world:kind"` → date): **arrival** (entering the world), **tasting** (saving one of its signatures), **master** (finishing its game via `useBest().submit`, or saving a creation in its Atelier).
- `prefs.stamp()` sets `fresh`, shown by `StampToast`. Stamp art: `PassportStamp.tsx` (ink, outline and motif per world).
- Book: cover, identity page (name, MRZ lines), 9 visa pages, golden "Dünya Gezgini" seal page when all 27 are collected.

## Alcohol-free (0%)
- Header pill **0% Alkolsüz** toggles `prefs.zero`: cards, the bar page and "start from a classic" in the Atelier switch to zero-proof versions; zero-proof originals sort first on /cocktails.
- Cocktail detail has an **Orijinal / Alkolsüz** switch; swapped lines say "X yerine".
- Atelier and Cellar have an "Alkolsüz 0%" shelf/filter (`ingredient.zero`). Adding an alcoholic ingredient? Add it to `MAP` in `zero.ts` (category fallbacks exist).

## World menus (`/cocktails`)
`/cocktails` opens on the world's printed menu (`WorldMenu.tsx`); "Tüm tarifler" (`#all`) shows the old grid with search and filters, and the back button returns to the menu. Per world: Maison Art Deco carte (No. I, II…), Anatolia meyhane list under a mihrab arch (Arabic-Indic numerals, kilim rules), Cosmos flight manifest (star coordinates), Jazz speakeasy card (prices in cents by strength), Sakura vertical oshinagaki (kanji numerals, hanko seal), Alchemist formulary on parchment (planet sign per family, wax seal), Tiki grog log in a bamboo frame (mana dots = strength), Boreal birch-bark scroll (❄ degrees = ABV), Riviera bistro chalkboard (vintage year). Marks live in `MARK`, kicker and footer lines in `HEAD`; skins in `globals.css` → "WORLD MENUS".

## Pages
`/` home · `/cocktails` + `/cocktails/[id]` (name, ingredients and **Yap** first: on a phone the glass stands beside the name, `.detail.drink` grid; "Yap" scrolls to the steps `#yap`, where Guided Making (1.3) will open; then story, facts, steps, why it works, taste radar (beside the glass on wide screens), family) · `/cellar` + `/cellar/[id]` · `/atelier` (the world's bar: 3D bottle shelves, counter, vessel & garnish pickers, gauge, save signature; picking a bottle plays `PourFx`, the bottle tipping beside the glass with a stream of its colour, positioned from `glassGeometry()`; "Şansına" = `drawCocktail()` in `src/lib/randomizer.ts`: family frame + cellar picks weighted to the world's bottles and My Bar, one sugar/acid correction, a world-flavoured name, poured one by one) · `/lineage` (family tree) · `/concierge` · `/bar` (what can I make) · `/party` (party planner) · `/secret` (weekly secret ingredient) · `/season` (the season's menu, poster and badge, while one is on) · `/glass-ice` · `/games` · `/passport` · `/defter` (Journal) · `/worlds` · `/book` (Cocktail Book) · `/collection` (printable menu) · `/offline` · `/r/[code]` (shared recipe) · `/api/card` (card image).

## How to add things
- **Ingredient**: add a row to `ingredientsMore.ts` (look string: `"tint[,o][,shape][,glassTint][,capColor]"`, profile = 6 digits sweet/sour/bitter/strong/fresh/aromatic).
- **Cocktail**: `c(...)` in `cocktails.ts`; `world` = `"all"` or a world id; `parent` links the Lineage tree.
- **World**: `WorldId` in `types.ts` → `worlds.ts` → tokens in `globals.css` → kit in `themeKit.ts` → backdrop, vessels, gauge, bottle style, music band, game.

## Decisions & gotchas
- Logo: owner's design, fine-line martini with olive; wordmark **GARNISH** / COCKTAIL WORLDS (`Logo.tsx`).
- Turkish `text-transform: uppercase` turns i into İ: set `lang={nameLang(x.name)}` (`src/lib/ui.ts`: "en" when the name is the same in TR and EN) wherever a name is rendered, else MARTİNİ / RİVİERA. `npm run smoke` catches misses.
- SVG arcs over 180° need the large-arc flag (see `BalanceGauge`).
- Grid children with horizontal scrollers need `min-width: 0`, or the page widens.
- No tabs in the header: all pages are in `GarnishMenu`; on phones (≤760px) the five most used are also in the bottom bar (`TabBar`). On phones (≤600px) the header keeps only signs (back, 0%, music, globe, menu; with a back button the world's name under GARNISH gives way, under 380px the wordmark too); add a new header control only if it still fits at 390px (`npm run smoke` reports a header wider than its row). Anything fixed to the bottom of the screen sits above the bar: `calc(… + var(--tabbar-h) + var(--safe-bottom))`.
- The theme kit makes `.detail-art` `position: relative`, so its sticky `top: 100px` shifts it down wherever it is not sticky: the phone rule sets `top: auto`.
- Home hero ends with an invitation to open the world's menu (`INVITE` in `src/app/page.tsx`), one line per world in the host's voice.
- Owner did not want: the old scale, flat bottles and glasses, the busy bright çini wall, the turquoise band on Anatolia glasses. (Same reason Riviera's counter is travertine with only a thin majolica edge.)
- Backdrops are `position: fixed`; full-page screenshots only show them in the first viewport. That is expected.
- **Server drawing rules** (0.4): a client component's first render must equal the server's. Never read `window`, `navigator`, `localStorage`, the clock or `Math.random()` while rendering: do it in an effect, or wait for `useHydrated()` (`src/lib/useHydrated.ts`, as the offline kit, the party's share button and the games do). Trigonometry drawn into SVG goes through `sin`/`cos` from `src/lib/trig.ts` (Node and Chrome disagree on the last digit). Things only the visitor's browser knows (the hour, their data) show once known: the hour's greeting fades in, `MINE` pages wait. A production mismatch shows as "Minified React error #418" in `npm run smoke`; `next dev` names the element.
- Every page is dynamic now (the layout reads the cookie). Pages that do not depend on the visitor still render fast; nothing is prerendered except the theme files, icons and manifest.

## Recipe sharing
- "Paylaş" on every cocktail page opens `SharePanel`. The link is `/r/<code>`: `negroni.jazz.en` (site cocktail · world, `maison-bordeaux` for a palette · lang · `.0` alcohol-free) or `~<base64url JSON>` for the visitor's own creation (it only lives in their browser, so the link carries the recipe; validated on read, the sharer's passport name rides along as `by`).
- `/r/[code]` (dynamic) shows a banner (who shared it, which world; "Bu dünyaya git", Jazz still asks for its password; "İmzalarıma ekle" for creations) above the normal `CocktailDetail`.
- `/api/card?c=<code>&f=wide|tall` renders the card (1200×630 or 1080×1350) with `next/og`: world wall + band + corners from `themeKit`, the same `GlassSvg`, world fonts fetched from Google Fonts subset to the card's text (the `ImageResponse` needs truetype). It is the og:image for `/r/…` and `/cocktails/[id]`, the panel's preview and the download. Satori rules: every multi-child div `display:flex`, borders only solid/dashed. `metadataBase` comes from `VERCEL_PROJECT_PRODUCTION_URL`.
- Locally, Node's fetch ignores the proxy: start the server with `NODE_USE_ENV_PROXY=1` or the card falls back to the default font.

## Cocktail Book (`/book`)
- `src/data/book.ts`: `BOOK_FROM_SITE` (41 site cocktails: the canon, golden-age, tiki, spritz, alcohol-free classics) + `BOOK_EXTRAS` (12 famous drinks written only for the book: Cosmopolitan, Caipirinha, Bloody Mary, Pisco Sour, Mint Julep, White Russian, Bellini, Clover Club, Penicillin, Paper Plane, Dark 'n' Stormy, Brandy Alexander) = 53 pages. `CocktailBook.tsx` renders cover, contents and one two-page spread per drink.
- Effect: the photo (or, until there is one, the glass drawn large) sits faded and grey; when the spread is in view (`IntersectionObserver` → `.lit`) or hovered it comes up to full colour, and the text page brightens with it.
- Book form per world ("COCKTAIL BOOK" in `globals.css`): Maison black morocco with gilt fillets, Anatolia illuminated manuscript (gold and lapis tezhip, arch), Cosmos holographic star atlas, Jazz black ledger with brass corners, Sakura stitched orihon with hanko, Alchemist oxblood grimoire with brass clasp, Tiki bamboo-bound scrapbook with tape, Boreal birch-bark boards, Riviera linen cellar notebook. Cover titles in `COVER`.
- **The leaf** (`src/data/bookDetail*.ts`, `Leaf` in `CocktailBook.tsx`): under every spread, a full-width page with the researched history (contested origins told as such: Margarita, Paloma, Bee's Knees, Mary Pickford, Southside, Last Word…), numbered steps, why it works, variations and a bartender's note, TR/EN, for all 53 drinks. Chapters: `Canon`, `Golden`, `Islands` (tiki, wine/highball, 0%), `Extras`. Add a drink to the book → add its entry too.
- **Photos: 46 of 53 done** (the plan removes them in 1.9, in favour of better drawings; add no more) (`src/data/bookPhotos.ts`). Still drawn: Sidecar, Tom Collins, White Russian, Paper Plane, Sazerac, Kir Royal, Shirley Temple (every Unsplash result had a logo, a face or the wrong drink). The API key allows 50 requests an hour; search and the `download_location` ping both count. A page uses its photo as soon as an entry exists. Unsplash only (Pexels blocks automated access). Use the official API with `UNSPLASH_ACCESS_KEY` from the environment (`Authorization: Client-ID …`); never scrape, never spoof a browser. Hotlink `urls.raw` (the page adds size params), call the photo's `links.download_location` once when you choose it, and keep the credit (photographer + Unsplash, with links; the page renders it). Check every photo by eye: the right drink, no logos, no faces. This is the only exception to "no image files".

## Roadmap: from a site to an app (Dec 2026)
From the plan deck "Siteden satılan bir uygulamaya" (Dec 2026). Verdict: the design cannot be copied, the gaps can be closed. Strengths: nine real worlds, the drink maths, 0% mode, Anatolia, the tools (My Bar, party, sharing, offline, the book). Gaps before asking for money: ~28 drinks visible per world, navigation, world lock hides content, games and passport do not help anyone make a drink, every feature × 9 worlds (~15 faces per world), photos clash with the drawn identity, Turkish law on alcohol advertising.

**Owner's decisions (survey):**
| Topic | Decision |
| --- | --- |
| Navigation | Phone bottom bar (Keşfet · Tarifler · Atölye · Barım · Defter) + a world-drawn back button on every sub-page |
| Games & passport | Games go; the passport becomes **Ustalık Yolu** (Mastery Path) |
| World lock | Every recipe everywhere; a world's signatures under their own heading in the menu |
| Visuals | Unsplash photos go; drawings become more realistic and eye-catching |
| Price & platform | Garnish Pro 24.99 $/yr · 4.99 $/mo · 59.99 $ lifetime; iOS first (Capacitor), Android 2–4 weeks later. Free: classics, one world, basic My Bar |
| Brands · Jazz | Brand suggestions become generic recipes · the Jazz password stays as a ritual, locks nothing, gives a hint after the first wrong try |
| Design | Identity stays; legibility and layout renewed (0.8) |
| New Year · music | Yılbaşı right after 0.1 · Spotify goes, the worlds' own generated music is remade better |
| Market | Turkey bans alcohol promotion (4250/6, widened by 7584, Jun 2026; Meta allows no alcohol ads): English first, world market; in Turkey speak through 0%. App Store most likely 18+. Trademark search for "Garnish" before the domain |

**Faz 0 · Dec – early Jan · solid ground**
- 0.1 Next.js 16.5 security update and CI (types, tests, build, quick smoke) ✔ (16.5.1, `npm audit` clean; the tests also caught the shaken-dilution sign, fixed in `balance.ts`)
- 0.2 Season layer + **Yılbaşı** (on the web by ~20 Dec) ✔ (garland, `/season` with poster and badge, 10 drinks incl. 3 alcohol-free, the toddy glass)
- 0.3 Back button, phone bottom bar, reorganised cocktail page (name, ingredients and "Yap" on the first screen; today they sit ~900 px down) ✔ (the world-drawn "‹", back or up, edge swipe in the home-screen app, Keşfet · Tarifler · Atölye · Barım · Defter, `/defter`, the drink page reordered)
- 0.4 World and language in a cookie → content rendered on the server (today the HTML is empty, the recipe is drawn in the browser); fonts and theme per world (today 135 KB of theme CSS and 22 font families on every page); Google recipe data ✔ (the `garnish` cookie, every page drawn on the server with the gate over it on a first visit, per-world fonts and theme files, Recipe JSON-LD, titles per page, sitemap and robots)
- 0.5 Search across every world; world lock off, signatures under their own heading
- 0.6 Unit tests, error tracking, analytics that collect no personal data
- 0.7 Games go; brand suggestions become generic recipes
- 0.8 Design pass: screen sweep of the 9 worlds, type scale, readable body text, ornaments away from text, contrast, the new cocktail page (after 0.3)

**Faz 1 · Jan – Mar · a product worth paying for**
- 1.1 Shared core package (site + Venue), a "world definition" structure, CSS in one file per world
- 1.2 Accounts and sync (right after 0.4): email code, Google; Apple once the developer account exists. The app works without an account (account = backup, sync, Pro); local data moves in at the first sign-in; delete account in the app. Letters come in the user's world's paper (Venue's ~520 lines of email code move over): sign-in code, welcome (3 drinks from My Bar), weekly secret envelope, season opening, "sent you a drink", party invitation, Pro gift card. Promotional letters: İYS registration, explicit consent, unsubscribe. "Hide My Email" needs the sending domain registered with Apple. Order: A domain · B preference layer · C sign-in · D sync · E account page · F consented letters
- 1.3 Rehberli Yapım (Guided Making): step by step in large type, screen kept awake, shake timer with the world's sound, scaling, jigger drawing
- 1.4 Damak Defteri (Palate Journal): drinks made or had, rating, note, own photo; the 6-axis radar becomes the user's palate map
- 1.5 Ustalık Yolu: one lesson per family (6), three drinks each; made and saved → a stamp; at the end the "Usta" card
- 1.6 Barım 2.0: next bottle ("buy this, +14 recipes"), shopping list, units ml / oz / cl, scaling
- 1.7 Content wave 1: 87 → ~250 recipes, automatic balance check
- 1.8 Kadehler 2.0 (Venue's realistic glasses as the base, ~30 vessels: shot, snifter, Glencairn, hurricane, julep, wine, beer; "why this glass" on each), shot bar (~25 brand-free shots) and a layer calculator (density from sugar and alcohol: pour order, will the layers hold). No drinking games or counters (App Store 1.4.3)
- 1.9 The book's content onto the cocktail pages (+ reading mode); photos go

**Faz 2 · Mar – May · store: iOS first, Android 2–4 weeks later**
- 2.1 Capacitor shell (offline bundle, haptics, share, swipe back). Not React Native: the world system is CSS and SVG
- 2.2 Garnish Pro: RevenueCat and store payments; a paywall in each world's style
- 2.3 Privacy, KVKK/GDPR, terms; age gate (18, US 21); responsible drinking
- 2.4 Store images, transition video, App Store featuring request; English first, DE/ES/FR
- 2.5 TestFlight with 50–100 people. Targets: day-7 retention ≥ 20%, trial → paid ≥ 4%

**Faz 3 · June → · growth**: Garnish'e sor (chat with the world's host; knows My Bar and the palate; every invented recipe goes through the balance engine) · Ev partisi menüsü (guests choose on their own phones, Venue's technology) · content waves to 450–600 recipes, wine, beer and coffee guide (Venue's cellar library: Turkish grapes, serving temperature; Kir, sangria, mulled wine, Michelada, Shandy, Irish coffee, Hot Toddy; food pairing) · season calendar (Yılbaşı · Sıfır Ocak · Sevgililer · Bahar · Yaz spritz · Bağ bozumu · Cadılar Bayramı · Kış ve sıcak şarap: decoration, 8–12 drinks, the host's line, a poster, a Journal badge; not a full world) · widget and My Bar from a shelf photo · Venue bridge: a real stamp in the Journal for a drink had at a bar.
- Cut if time runs short: shelf photo, widget, Android at launch, 7 languages (TR/EN instead). Cut already: Spotify.
- Merged: Cellar + Glass & Ice + techniques → Akademi · Concierge → Garnish'e sor · Collection and print → Party and Favourites · Lineage → a view in Recipes.

**Costs and timing**: Google Play 25 $ once (before Android) · trademark search (before the domain) · Apple Developer 99 $/yr (start of Faz 2, ~March; a company account takes 2–3 weeks) · Supabase Pro ~25 $/mo (free is enough while developing; required before TestFlight) · a Garnish domain (before 1.2). Sign in with Apple once the Apple account exists.
