milestone: M1
Overwrite `src/map/mapRenderer.js` (render file). Imports: `* as THREE from 'three'`, `{ CONFIG }` from '../config.js', `{ tileToWorld }` from './grid.js'.
Export `buildMap(grid)` -> `THREE.Group`:
- For each tile make a `THREE.Mesh` with `BoxGeometry(TILE*0.98, boxH, TILE*0.98)` where `boxH = Math.max(0.2, (tile.h + 1) * CONFIG.HEIGHT_STEP)`. Use ONE shared geometry per distinct `boxH` (cache in a Map) and ONE shared material per tile type: `new THREE.MeshStandardMaterial({ color: CONFIG.tileColors[type] ?? 0x888888, flatShading: true })`.
- Position: `const p = tileToWorld(x, y, tile.h)`; `const top = tileTopY(tile)`; `mesh.position.set(p.x, top - boxH / 2, p.z)`.
- Set `mesh.userData = { tileX: x, tileY: y }`.
- Return the group; set `group.userData.disposables = [...geometries, ...materials]`.
Export `disposeMap(group)`: calls `.dispose()` on every item in `group.userData.disposables`.
Export `tileTopY(tile)` -> `tile.h * CONFIG.HEIGHT_STEP + CONFIG.HEIGHT_STEP`.
Done when `npm run build` passes (no tests).
