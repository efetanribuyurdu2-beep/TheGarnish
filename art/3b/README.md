# The pictures (Blender)

Every drink, bottle, vessel, book and room of the site is modelled here in Python and rendered with Cycles on the CPU. The rooms are
furnished with real things from Poly Haven (furniture, plants, materials, skies: all CC0, no credit owed), fetched once by `ph.py`.

```
W=<a folder outside the repository>/m; mkdir -p $W; cp -r art/3b/* $W
python3 -m venv $W/../bv && $W/../bv/bin/pip install bpy pillow numpy      # bpy 5.x wants Python 3.13
node --import ./tests/support/alias.mjs art/3b/export.mjs $W               # drinks.json, ings.json
cd $W && python3 seed.py <repository>                                       # what the site already has
../bv/bin/python feet.py                                                    # how wide every vessel and bottle stands

../bv/bin/python drink.py 300 10 negroni          # a quick look: dr/negroni-q.png
../bv/bin/python drink.py 640 48 negroni          # the real one: dr/negroni.png (30–90 s); part=0/4 draws a quarter of what is missing
../bv/bin/python live.py 2 64 snifter             # a vessel, empty and full, for the live glass (`i` = the ice)
../bv/bin/python tools.py 2 64                    # what the guide works with: jigger, jug, mixing glass, spoon, a shaker per world
../bv/bin/python bottles.py 230 24 gin            # a bottle
../bv/bin/python season.py 540 64 ocak            # a season's flowers: se/ocak.png
node covers.cjs && ../bv/bin/python book.py 700 48                          # the nine Cocktail Books (covers drawn flat, then pressed into leather, cloth, bark)
node seals.cjs && node tiles.cjs && ../bv/bin/python secret.py 520 48       # the secret of the week: nine wrapped bottles, their wax and printed cloth
python3 pack.py && python3 site.py <repository>   # crop, compress, measure, copy; `git status` shows what changed

bash ab.sh jazz .4 24                             # a quick look at a room, phone and desktop side by side: pn/jazz.png
bash fin.sh 64 jazz-phone jazz-desk               # the finished plates (3–10 min each): pn/jazz-phone.png + depth + the bar's lines
python3 rooms.py <repository> jazz                # into the site: r/<world>-p|d.webp, -z (depth), -t (the small one), `pl` in scene3d.json
../bv/bin/python shelf.py jazz                    # a shelf board of the room's own counter
```

**A room** (`n_<world>.py`, `build(phone)`): the camera stays where the site knows it (`CAMS` in `room.py`; the counter's top is z = 0, the
glass stands at the origin, 1 = 10 cm). Things on the counter are set down with `stand(…)`; everything beyond it is composed on the picture:
`at(u, v, y)` is the point seen at (u, v) of the frame, y glass widths behind the glass, `put(…)` sets a real thing there. Keep the middle of the
counter empty (the page's drinks stand there) and the left of the desktop plate quiet (the words).

**Ice** (`fz.py`): `clear` (a cube: half of them flawless, the others with one thin plume of trapped air), `carved` (the big ball, cut by hand into
flat strokes), `lump` (a collins spear), crushed by the hundred. Clouds, dense cores and the same crack in every cube are what made it look false.

Bottle labels need five Google Fonts as `fonts/<name>.ttf` in the work folder: `bm` Bodoni Moda 500, `cg` Cormorant Garamond 600, `fg` Figtree 600,
`r` Ruslan Display, `t` Aref Ruqaa. Drinks and vessels need none.

**A new vessel**: its outer and inner profile in `SH` (`drink.py`, 1 = 10 cm; clear ones also in `CLEAR`, others get a body in
`body()`), then `live.py`, then in the site: `Glass`, `GLASS_LABEL`, `GLASS_WHY`, `ROOM`, the two `GLASSES` allow lists
(share.ts, prefsClean.ts), a shape in `glassSvg.tsx`, `/glass-ice`. `tests/glass.test.mjs` names what is missing.

**A drink drawn again** gets a new address by itself (`n` in `scene3d.json`). Bottles, vessels, shelves and rooms do not: raise `V`
in `site.py`, `git mv public/3b/<old> public/3b/<new>`, and change the number in the world.css files, next.config.ts and tests/glass.test.mjs.
