# The pictures (Blender)

Every drink, bottle, vessel and room of the site is modelled here in Python and rendered with Cycles on the CPU.

```
W=<a folder outside the repository>/m; mkdir -p $W; cp art/3b/* $W
python3 -m venv $W/../bv && $W/../bv/bin/pip install bpy pillow numpy      # bpy 5.x wants Python 3.13
node --import ./tests/support/alias.mjs art/3b/export.mjs $W               # drinks.json, ings.json
cd $W && python3 seed.py <repository>                                       # what the site already has
../bv/bin/python feet.py                                                    # how wide every vessel and bottle stands

../bv/bin/python drink.py 300 10 negroni          # a quick look: dr/negroni-q.png
../bv/bin/python drink.py 540 24 negroni          # the real one: dr/negroni.png (5–30 s)
../bv/bin/python live.py 1 28 snifter             # a vessel, empty and full, for the live glass
../bv/bin/python bottles.py 230 24 gin            # a bottle
../bv/bin/python season.py 540 64 ocak            # a season's flowers: se/ocak.png

python3 pack.py && python3 site.py <repository>   # crop, compress, measure, copy; `git status` shows what changed
```

Bottle labels need five Google Fonts as `fonts/<name>.ttf` in the work folder: `bm` Bodoni Moda 500, `cg` Cormorant Garamond 600, `fg` Figtree 600,
`r` Ruslan Display, `t` Aref Ruqaa. Drinks and vessels need none.

**A new vessel**: its outer and inner profile in `SH` (`drink.py`, 1 = 10 cm; clear ones also in `CLEAR`, others get a body in
`body()`), then `live.py`, then in the site: `Glass`, `GLASS_LABEL`, `GLASS_WHY`, `ROOM`, the two `GLASSES` allow lists
(share.ts, prefsClean.ts), a shape in `glassSvg.tsx`, `/glass-ice`. `tests/glass.test.mjs` names what is missing.

**A drink drawn again** gets a new address by itself (`n` in `scene3d.json`). Bottles, vessels and rooms do not: change `V`.
