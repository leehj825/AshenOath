milestone: M3
Overwrite `src/combat/effects.js` (render file, under 110 lines). Imports: `* as THREE from 'three'`, `{ tileToWorld }` from '../map/grid.js', `{ tileTopY }` from '../map/mapRenderer.js'.
Export `createEffects(scene, grid)` -> `{ update(dt), chantMarker(unit, on), floatText(x, y, text, color), burst(x, y, color), clear() }`:
- `chantMarker(unit, on)`: keeps a Map unit.id -> marker mesh. When `on` is true and no marker exists, create `TorusGeometry(0.5, 0.05, 6, 20)` rotated -PI/2 on X, MeshBasicMaterial color 0xb070ff transparent opacity 0.9, add to scene, positioned at the unit tile (`tileToWorld(x,y)` for x/z, `tileTopY(tile)+0.9` for y, tile = `grid.tiles[y*grid.w+x]`). In `update(dt)` markers rotate on Y by `dt*2`. When `on` is false, remove the marker and dispose its geometry and material.
- `floatText(x, y, text, color)`: a `THREE.Sprite` using a CanvasTexture (64x32 canvas, bold 24px text in the given CSS color string, black outline), scale (1.2, 0.6, 1), starts at the tile top + 1.2, rises 1 unit over 0.9 s, then is removed and disposed. Track active sprites in an array processed in `update(dt)`.
- `burst(x, y, color)`: a sphere (`IcosahedronGeometry(0.3,0)`, MeshBasicMaterial color, transparent) at the tile top + 0.5 that scales from 0.3 to 2.2 and fades to opacity 0 over 0.5 s, then is removed and disposed.
- `clear()`: removes and disposes everything active.
Done when `npm run build` passes (no tests).
