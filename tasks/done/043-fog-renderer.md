milestone: M4
Overwrite `src/map/fogRenderer.js` (render file, under 80 lines). Imports: `* as THREE from 'three'`, `{ tileToWorld, tileKey }` from '../map/grid.js', `{ tileTopY }` from '../map/mapRenderer.js', `{ visibleSet }` from '../core/torch.js'.
Export `createFog(scene, grid)` -> `{ update(state, meshes), dispose() }`:
- On creation: one shared `PlaneGeometry(1, 1)` rotated -PI/2 on X and one shared `MeshBasicMaterial({ color: 0x000008, transparent: true, opacity: 0.62, depthWrite: false })`. For each tile make a mesh at `tileToWorld(x,y)` x/z and `tileTopY(tile) + 0.02` y; add all to the scene; keep them in an array indexed `y*grid.w + x`.
- `update(state, meshes)`: `vis = visibleSet(state)`; each fog mesh `visible = !vis.has(tileKey(x,y))`. `meshes` is a Map unitId -> unit mesh: for every alive enemy unit set `meshes.get(id).visible = vis.has(tileKey(u.x,u.y))`; player units are not touched. (Call order note: callers run `setUnitMeshState` first, then `update`.)
- `dispose()`: remove meshes from the scene and dispose the shared geometry and material.
Done when `npm run build` passes (no tests).
