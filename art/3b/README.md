# The pictures (Blender)

Every drink, bottle, vessel, book and room of the site is modelled here in Python and rendered with Cycles on the CPU. The rooms are
furnished with real things from Poly Haven (furniture, plants, materials, skies: all CC0, no credit owed), fetched once by `ph.py`.

```
W=<a folder outside the repository>/m; mkdir -p $W; cp -r art/3b/* $W
python3 -m venv $W/../bv && $W/../bv/bin/pip install bpy pillow numpy      # bpy 5.x wants Python 3.13
node --import ./tests/support/alias.mjs art/3b/export.mjs $W               # drinks.json, ings.json
cd $W && python3 seed.py <repository>                                       # what the site already has
../bv/bin/python feet.py                                                    # how wide every vessel and bottle stands

(cd mo && node r.cjs *.svg)                                                # the painted motifs: tulips for the fincan, gold suns, the bee, lemons…
../bv/bin/python drink.py 300 10 negroni          # a quick look: dr/negroni-q.png
../bv/bin/python drink.py 640 48 negroni          # the real one: dr/negroni.png (30–90 s); part=0/4 draws a quarter of what is missing
../bv/bin/python live.py 2 64 snifter             # a vessel, empty and full, for the live glass (`i` = the ice)
../bv/bin/python tools.py 2 64                    # what the guide works with: jigger, jug, mixing glass, spoon, a shaker per world
../bv/bin/python bottles.py 300 36 gin            # a bottle (AGAIN=1: draw it although it is there)
LG=en ../bv/bin/python bottles.py 300 36 gin      # the same bottle with its English label (bt-en/ → b/en/): every bottle has both
../bv/bin/python season.py 540 64 ocak            # a season's flowers: se/ocak.png
node covers.cjs && ../bv/bin/python book.py 700 48                          # the nine Cocktail Books (covers drawn flat, then pressed into leather, cloth, bark)
node seals.cjs && node tiles.cjs && ../bv/bin/python secret.py 520 48       # the secret of the week: nine wrapped bottles, their wax and printed cloth
node covers.cjs && ../bv/bin/python passport.py 700 48                      # the leather passport of the Mastery Path, standing open: se/passport.png
python3 pack.py && python3 site.py <repository>   # clear the glass under the drink, crop, compress, measure, copy; `git status` shows what changed

bash ab.sh jazz .4 24                             # a quick look at a room, phone and desktop side by side: pn/jazz.png
bash fin.sh 64 jazz-phone jazz-desk               # the finished plates (3–10 min each): pn/jazz-phone.png + depth + the bar's lines
python3 rooms.py <repository> jazz                # into the site: r/<world>-p|d.webp, -z (depth), -t (the small one), `pl` in scene3d.json
../bv/bin/python shelf.py jazz                    # a shelf board of the room's own counter
../bv/bin/python weave.py                         # Anatolia's rug, knot by knot (its room needs it first)
```

**Clear glass** (`clear.py`, called by `pack.py`): a foot, a stem and a thick base are rendered in front of the studio's floor and come out as
solid brown. Under the drink only what the glass itself does stays (glints, dark edges, the light along the rim, a little of the drink's colour
running down), so the bar's own stone shows through. It needs every vessel's profile: `insides.json`, written by `insides.py`. `python3 clear.py
maison negroni vesper` lays a before and after on a room's counter (`tq/clear.png`); `pack.py -f` packs everything again.

**Shelves** (`shelf.py`): one long board cut from the room's counter whose two ends meet (`endless` in `pack.py`), so a row of drinks stands on
one board: `--plank` in oda.css moves it by the card's place.

**Maison's three palettes** are three rooms: `n_midnight.py` and `n_bordeaux.py` set `n_maison.PAL` (the colour tables `C`) and build the same bar in
azurite and moonlit agate, in rosso levanto and garnet onyx. Only their colour goes to the site; depth and places are Maison's.

**A room** (`n_<world>.py`, `build(phone)`): the camera stays where the site knows it (`CAMS` in `room.py`; the counter's top is z = 0, the
glass stands at the origin, 1 = 10 cm). Things on the counter are set down with `stand(…)`; everything beyond it is composed on the picture:
`at(u, v, y)` is the point seen at (u, v) of the frame, y glass widths behind the glass, `put(…)` sets a real thing there. Keep the middle of the
counter empty (the page's drinks stand there) and the left of the desktop plate quiet (the words).

**Ice** (`fz.py`): `clear` (a cube: half of them flawless, the others with one thin plume of trapped air), `carved` (the big ball, cut by hand into
flat strokes), `lump` (a collins spear), crushed by the hundred. Clouds, dense cores and the same crack in every cube are what made it look false. Crushed ice is the
other way round: `snow()` gives every piece its own white, thick here and gone there, or a glass of it reads as crumpled foil. In an opaque
cup it lies on a false floor just under the drink, so that it heaps over the rim. `icecup()` cuts the glass of ice itself (knife marks, rime at the
foot). How white the ice comes out of `pack.py` is the two numbers of `snow(im, …)`: less for ice that was rendered white already.

**The drink's colour** comes from the site (`src/core/colour.ts`; after a change there run `export.mjs` and draw the drinks whose `col` moved, `-f` at the end draws over what is there). In the glass: Beer's law for clear ones; milky and juicy ones (`op` in `export.mjs`) have a little light of their own (`MILK`), or they
read as grey plaster. `FADES`: the drinks whose recipe leaves two colours in the glass (Tequila Sunrise, Bramble, Dark 'n' Stormy, White Russian,
Queen's Park Swizzle): the colour at the foot, the one on top, and between which heights they meet.

**Froth** (`drinkmat`'s foam): warm cream, never white; its bubbles are small on top and larger at the foot, where it sinks into the drink instead of ending in a line. A
cloudy sparkling drink (beer, a spritz with juice: `HAZE`) keeps its colour by absorption and glows a little, or it turns to grey mist.

**What is in a bottle** (`build_b()` in `bottles.py`): three kinds. A clear one (`clr`: gin, vodka, soda) has nothing behind it but two thin strips of light at its sides
and one down its front, so the room is seen through it; a photographer's card there made vodka look like milk. A pale one (`pale`: white wine, vermouth, rosé) has its own
colour behind it, half seen through. A juice, cream or coconut milk (`cloudy()`, the ids in `JUICE`) is a body lit from the front. `AGAIN=1` draws over what is there.
A coloured one goes through `seen()`: a drink's own glow washed whisky out to peach, so a bottle glows little, an amber not at all, and an amber takes
more of the light the yellower it is (scotch, beer, honey); a lemon yellow (limoncello) stays bright.

**Garnishes** (`garnish()` in `drink.py`): they have a light of their own (`lamp()`, light linking: it reaches the garnish and nothing else, so the
glass keeps its dark edges). What a recipe presses in the glass stays in it (`MUDDLE`, `muddle()`: mint, basil, limes laid along the wall).

Bottle labels need five Google Fonts as `fonts/<name>.ttf` in the work folder: `bm` Bodoni Moda 500, `cg` Cormorant Garamond 600, `fg` Figtree 600,
`r` Ruslan Display, `t` Aref Ruqaa. Drinks and vessels need none.

**What is painted on a cup** (`mo/*.svg`, one tile each): `decal()` in `drink.py` lays a tile round a turned vessel n times between two heights
(İznik tulips, the Deco band and the bee, majolica lemons, reindeer burnt into birch, a sea of waves), `gilt()` fires one onto clear glass in gold
(the tulips of the tea glass); 花 is burnt into the masu; the kylix is red-figure (a meander over an olive branch). The tiki mug's glaze breaks to
rust where it runs thin over a ridge (attribute `up`), the copper mug is hammered (a voronoi bump) with a rolled brass rim.

**A new vessel**: its outer and inner profile in `SH` (`drink.py`, 1 = 10 cm; clear ones also in `CLEAR`, others get a body in
`body()`), then `live.py`, then in the site: `Glass`, `GLASS_LABEL`, `GLASS_WHY`, `ROOM`, the two `GLASSES` allow lists
(share.ts, prefsClean.ts), a shape in `glassSvg.tsx`, `/glass-ice`. `tests/glass.test.mjs` names what is missing.

**A drink drawn again** gets a new address by itself (`n` in `scene3d.json`). Bottles, vessels, shelves and rooms do not: raise `V`
in `site.py`, `git mv public/3b/<old> public/3b/<new>`, and change the number in the world.css files, next.config.ts and tests/glass.test.mjs.
