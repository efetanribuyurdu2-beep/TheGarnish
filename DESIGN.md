---
name: Garnish · Cocktail Worlds
description: A cocktail guide in nine drawn worlds; Maison (Art Deco, black marble, gold) is the default every other world restyles.
colors:
  marble-black: "#0b0b0b"
  smoke-surface: "#151413"
  smoke-surface-raised: "#1d1b19"
  champagne-ink: "#efe6d2"
  aged-paper-muted: "#a69d8a"
  deco-gold: "#c9a961"
  gold-hairline: "rgba(201, 169, 97, 0.28)"
typography:
  brand:
    fontFamily: "Cormorant Garamond, Georgia, serif"
  display:
    fontFamily: "Bodoni Moda, Georgia, serif"
    fontWeight: 500
    letterSpacing: "0.04em"
  body:
    fontFamily: "Jost, system-ui, sans-serif"
    fontWeight: 400
  label:
    fontFamily: "Jost, system-ui, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 500
    letterSpacing: "0.16em"
  small:
    fontFamily: "Jost, system-ui, sans-serif"
    fontSize: "0.875rem"
  tiny:
    fontFamily: "Jost, system-ui, sans-serif"
    fontSize: "0.75rem"
rounded:
  hairline: "2px"
  pill: "999px"
components:
  button:
    backgroundColor: "{colors.deco-gold}"
    textColor: "{colors.marble-black}"
    typography: "{typography.label}"
    rounded: "{rounded.hairline}"
    padding: "11px 26px"
  chip:
    textColor: "{colors.aged-paper-muted}"
    rounded: "{rounded.pill}"
    padding: "6px 14px"
---

# Design System: Garnish · Cocktail Worlds

The values above are **Maison noir**, the default (`:root` in `src/app/globals.css`). Every other world (Anatolia, Cosmos, Jazz Bar, Sakura, Alchemist, Tiki, Boreal, Riviera, and Maison's midnight and bordeaux palettes) overrides the same custom properties in `src/core/worlds/<id>/world.css`, and redraws the controls in its own idiom. **The tokens are the contract, not the values:** components read `--bg --surface --surface2 --ink --muted --accent --accent2 --line --font-display --font-prose --radius`, never a world's colour. This file records the system; CLAUDE.md records how it is built and checked.

## Overview

**Creative North Star: "Nine real bars, one guide"**

Garnish is a cocktail guide that lets the visitor walk into nine places: a 1920s Paris bar, an Anatolian meyhane, a space lounge, a speakeasy, a Japanese counter, an apothecary, a tiki hut, a northern hall, a Riviera cellar. Each must feel like a real place, crafted and luxurious, never a template. The owner rejected the first fonts as generic ("AI-looking"), flat bottles and glasses, a busy bright çini wall, and a turquoise band on Anatolia's glasses: the bar is set by hand-drawn detail.

The worlds change everything the eye and ear meet: display face, ornament, the printed menu's form, glassware, gauges, the transition into the world and its sound, the host's voice. They never change what you can do: every recipe opens from every world, and the drink's name, ingredients and "Yap" come first on its page.

**Key Characteristics:**
- Every visual is hand-written inline SVG drawn on the server; no image files (the book's photos leave in 1.9).
- Dark walls with one metallic or pigment accent per world; light comes from gradients baked into SVG, never CSS `filter` on large animated layers.
- A characterful display face per world, a readable prose face for long italic text, a fixed brand face for the logo.
- Ornament frames content and stays off the words.

## Colors

One dark wall, one warm ink, one precious accent: in Maison, black marble, champagne and Deco gold.

### Primary
- **Deco Gold** (#c9a961): the accent: primary buttons, the active tab (`--ui-nav`), rules and frames, the gauge's needle. Never body text on the wall.

### Neutral
- **Marble Black** (#0b0b0b): the wall (`--bg`).
- **Smoke Surface** (#151413) and **Smoke Surface Raised** (#1d1b19): cards and sheets (`--surface`, `--surface2`).
- **Champagne Ink** (#efe6d2): text and `--accent2`.
- **Aged Paper Muted** (#a69d8a): secondary text (`--muted`), still 4.5:1 on the wall.
- **Gold Hairline** (rgba(201, 169, 97, 0.28)): borders and dividers (`--line`).

### Named Rules
**The Tokens Only Rule.** A shared component reads the custom properties; a colour written into shared CSS is a bug, because eight other worlds will not have it.
**The Measured Contrast Rule.** Contrast is measured against what is actually behind the words (`npm run design`): 4.5:1, 3:1 from 24 px.

## Typography

**Brand:** Cormorant Garamond, fixed in every world (the owner's logo never changes).
**Display:** a characterful face per world (Bodoni Moda, Aref Ruqaa, Syncopate, Limelight, Zen Antique, Grenze Gotisch, Kavoon, Ruslan Display, Aboreto), each with the latin-ext subset for Turkish.
**Prose:** a readable face for long italic text where the display face cannot carry it (Exo 2, Poiret One, Karla, Forum, Lora).
**Body:** Jost.

### Hierarchy
- **Display** (500, `--display-spacing`, case per world): page titles and drink names, with `lang={nameLang(name)}` so Turkish casing never makes MARTİNİ.
- **Body** (400, 1rem): running text, ≤ 36em a line (31em in Alchemist's narrow Cormorant).
- **Label** (500, 0.78rem, 0.16em tracking, caps): buttons, eyebrows, tab labels.
- **Small** (0.875rem): secondary text; the floor for running text on a phone.
- **Tiny** (0.75rem): the floor for anything at all. Never lighter than 400 under 20 px.

## Layout

Columns up to 1180 px (1080 px for the book and long reading). Breakpoints in use: 860 px (the drink page's sticky glass becomes inline), 760 px (the phone: bottom tab bar, `--tabbar-h`), 600 px (the header keeps only signs), 380 px (the wordmark gives way). Safe areas through `env(safe-area-inset-*)`; anything fixed to the bottom sits above the tab bar. Grid children with horizontal scrollers carry `min-width: 0`.

## Elevation & Depth

Depth is drawn, not cast: bottles, glasses and shelves carry their highlights and shadows inside the SVG. CSS shadows stay small and local (a button's hover); no blur or drop-shadow filters on large or many animated layers (they halved Tiki's frame rate and froze the Alchemist's smoke).

## Shapes

Maison is square-cut: `--radius` 2 px, gilded double rules, octagons and sunbursts. Chips are pills. Each world brings its own shapes through the same hooks: kilim steps, hanko seals, riveted brass, bamboo, ice hexagons, majolica tiles.

## Components

- **Buttons** (`.btn`, `.btn.ghost`): label type on the accent; each world redraws them (Maison gilded double rule, Jazz brass marquee, Sakura vermilion hanko, Riviera majolica tile…).
- **Chips** (`.chip`): pill, hairline border, muted ink; Jazz ticket stubs, Alchemist apothecary labels.
- **Inputs** (`.input`): focus through `--ui-field-focus`.
- **Navigation**: the Garnish menu (logo or menu button), the phone's bottom bar (Keşfet · Tarifler · Atölye · Barım · Defter), the world-drawn "‹" back button.
- **Signature components**: the world menu (`WorldMenu`), glassware (`GlassArt`), bottles (`Bottle`), the balance gauge, the world transition, the Cocktail Book, the passport and Mastery stamps.

## Do's and Don'ts

### Do:
- **Do** draw a new feature in all nine worlds, through the shared hooks (`--ui-thumb --ui-nav --ui-nav-h --ui-eyebrow --ui-field-focus`) and each world's `world.css`.
- **Do** keep text ≥ 12 px, running text on a phone ≥ 14 px, contrast 4.5:1 against the real background, and check with `npm run design`.
- **Do** keep ornament off the words: garlands scroll away, backdrop figures are watermarks on phones.
- **Do** skip transitions under `prefers-reduced-motion`.

### Don't:
- **Don't** write a font size under 0.75rem, or text under 20 px lighter than 400.
- **Don't** put a CSS `filter` on large or many animated layers.
- **Don't** show brand names or anything that reads as alcohol advertising.
- **Don't** add a header control that does not fit at 390 px.
- **Don't** add a UI library or image files.
