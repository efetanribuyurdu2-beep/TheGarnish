# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

(Next.js site today; an iOS app first, then Android, is planned as a Capacitor shell around the same web code (roadmap 2.1), so it stays `web`.)

## Users

People who make cocktails at home, with no single main audience (owner's answer, Dec 2026): first-timers who need each step shown, curious home makers looking for a recipe tonight, and experienced home bartenders who care about measures, balance and new drinks. Every screen has to work for all three: the beginner must not get lost, and the expert must not feel talked down to.

Their jobs: find a drink (by name, bottle, mood or world), make it (Guided Making, a timer, the jigger drawn), know what their shelf can make and what to buy next (My Bar), remember what they made and liked (Palate Journal), learn the families (Mastery Path), plan a party, share a recipe.

## Product Purpose

Garnish (GARNISH · Cocktail Worlds) is a cocktail guide set in nine drawn worlds: every recipe can be opened from any world, and the world changes how everything looks, sounds and is worded. It is moving from a free website to a paid app (Garnish Pro: 24.99 $/yr, 4.99 $/mo, 59.99 $ lifetime; free: the classics, one world, basic My Bar).

Success is measured first by people coming back and paying (owner's answer): day-7 retention ≥ 20 % and trial → paid ≥ 4 % (the TestFlight targets in the roadmap).

## Positioning

Nine worlds that each restyle the whole product (type, ornament, menus, glassware, gauges, transitions, sound, the host's voice), on top of real drink maths (dilution, final ABV, sugar/acid balance from Dave Arnold's measurements) and a full alcohol-free (0 %) mode. The design cannot be copied; the gaps (content count, accounts) can be closed.

## Operating Context

Used on phones first (a bottom tab bar under 760 px, home-screen app, offline cache), often at the counter with wet hands while making a drink (the screen is kept awake, large steps, swipe). Also on desktop for browsing and the printable menu. Bilingual Turkish / English; English first for the world market.

## Capabilities and Constraints

- Every page is drawn on the server in the visitor's world, language and unit (cookie); a client's first render must equal the server's.
- 97 drinks and 212 ingredients today; content wave 1.7 aims at ~250 drinks with an automatic balance check.
- Preferences and the journal live in the browser until accounts (1.2).
- Terms used in the product: worlds (Maison, Anatolia, Cosmos, Jazz Bar, Sakura, Alchemist, Tiki, Boreal, Riviera), Atölye (Atelier), Barım (My Bar), Defter (Journal), Damak Defteri (Palate Journal), Ustalık Yolu (Mastery Path), Rehberli Yapım / "Yap" (Guided Making), 0 % Alkolsüz.
- Current practice, not marked unbreakable by the owner: no image files, every visual is hand-written inline SVG (the book's Unsplash photos go in 1.9).
- Undecided: what exactly Pro locks beyond "free: classics, one world, basic My Bar"; the paywall's design (2.2).

## Brand Commitments

- **Nine worlds, each with its own identity** (owner: unbreakable). Every world must feel like a real place; luxury, crafted, never a template or "AI-looking" look. The logo and wordmark (GARNISH / COCKTAIL WORLDS, fine-line martini with olive) are the owner's and never change.
- **No brand names, no alcohol advertising** (owner: unbreakable). Bottle advice is generic (what to look for on a label). Turkey bans alcohol promotion (law 4250/6, widened by 7584): in Turkey the product speaks through 0 %. No drinking games or counters.
- **No personal data** (owner: unbreakable). Counting is our own (Supabase), with no cookie, IP, user agent or name; no consent banner needed.
- Voice: each world has a host who speaks in its own voice; the owner writes in Turkish, everything ships in TR and EN.

## Evidence on Hand

- The live site's own content: 97 drinks, 212 ingredients, the 53-page Cocktail Book with researched histories (`src/data/book*.ts`).
- The plan deck "Siteden satılan bir uygulamaya" (Dec 2026), summarised in CLAUDE.md's roadmap.
- Our own usage numbers at `/olcum` (once the database step is live).
- No testimonials, press, reviews or store ratings exist yet: never invent them.

## Product Principles

1. The world is the product: a new feature is drawn in each of the nine worlds, not in one neutral style.
2. A drink must be makeable from the first screen: name, ingredients and "Yap" come first.
3. Honest numbers: calories, strength and "+N recipes" are computed, never inflated.
4. Respect the visitor: no personal data, no brand placements, no pressure to drink; 0 % is a first-class version of every drink.
5. Measured, not eyeballed: type sizes, contrast and spacing are checked by `npm run design`.

## Accessibility & Inclusion

WCAG 2 AA contrast (4.5:1, 3:1 from 24 px) against what is actually behind the words; nothing under 12 px; running text on a phone ≥ 14 px; prose ≤ 80 characters a line; transitions skipped under `prefers-reduced-motion`; Turkish casing handled (dotted İ). Age gate (18, US 21) planned for 2.3.
