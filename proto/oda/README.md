# Dokuz mekân, 274 içki, bir atölye (prototip)

Prototip. `main`'e girmez, siteye bağlı değildir.

- `sahne/` Blender (`bpy` 5.3, Cycles, CPU) kaynakları: `kit.py` ve `props.py` ortak takım, `s_<dünya>.py` dokuz mekân, `drink.py` her içki, `bottles.py` her şişe, `live.py` atölyenin parçaları (boş kap, dolu kap, buz, süs), `plate.py` içkisiz fonlar, `shelf.py` raflar, `pack.py` sayfanın kullandığı webp ve `data.js`.
- `sayfa/` tek sayfa: `shader.js` mekân (resim + derinlik), `glass.js` canlı bardak ve `src/core/balance.ts` formülleri, `app.js` sayfalar.
- `test/` `all.cjs` 274 sayfa, `flow.cjs` birlikte yapma ve atölye, `shot.cjs` ekran görüntüsü.

Bir içki eklemek: `drinks.json` satırı, `python drink.py 440 32 <id>`, `python pack.py`.
