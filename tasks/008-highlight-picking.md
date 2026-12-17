milestone: M1
Two small render files.
1) Create `src/map/highlights.js`. Imports: `* as THREE from 'three'`, `{ CONFIG }`, `{ tileToWorld, getTile }` from './grid.js', `{ tileTopY }` from './mapRenderer.js'.
 Export `createHighlighter(scene, grid)` returning `{ show(tiles, kind), clear() }`:
 - `tiles` is an array of `{x, y}`; `kind` is 'move' | 'attack' | 'select' (color from `CONFIG.highlight[kind]`, opacity `CONFIG.highlight.opacity`).
 - Each highlight is a `THREE.Mesh` of one shared `PlaneGeometry(0.9, 0.9)` rotated -PI/2 on X, with a `MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false })` (one material per kind, cached). Position: x/z from `tileToWorld`, y = `tileTopY(tile) + 0.02`.
 - `show` first calls `clear()`. `clear()` removes meshes from the scene (do NOT dispose the shared geometry/materials).
2) Create `src/map/picking.js`. Import `* as THREE from 'three'`.
 Export `createPicker(camera, canvas, mapGroup)` returning `pick(clientX, clientY)` -> `{ x, y }` (tile coords from the hit mesh's `userData.tileX/tileY`) or `null`.
 - Use one `THREE.Raycaster` and one `THREE.Vector2`. Convert client coords with `canvas.getBoundingClientRect()` to NDC. `raycaster.intersectObjects(mapGroup.children, false)`; take the first hit.
Done when `npm run build` passes (no tests).
