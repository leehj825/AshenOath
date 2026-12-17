milestone: M1
Overwrite `src/main.js` (render file, keep under 80 lines). Wire the M1 demo:
- Imports: `createScene` from './core/scene.js'; `createDemoMap` from './map/demoMap.js'; `buildMap` from './map/mapRenderer.js'; `createHighlighter` from './map/highlights.js'; `createPicker` from './map/picking.js'; `reachable, standableTiles` from './map/pathfinding.js'; `getTile, tileToWorld` from './map/grid.js'; `CONFIG` from './config.js'.
- `const canvas = document.getElementById('game'); const hud = document.getElementById('hud');`
- Create scene, grid = `createDemoMap()`, `mapGroup = buildMap(grid)`, `scene.scene.add(mapGroup)`, `hi = createHighlighter(scene.scene, grid)`, `pick = createPicker(scene.camera, canvas, mapGroup)`.
- Center the camera: `const c = tileToWorld(grid.w / 2, grid.h / 2, 0); scene.setTarget(c.x, 0, c.z);`
- On `pointerdown` on the canvas: `const t = pick(e.clientX, e.clientY)`; if null call `hi.clear()` and return. Otherwise compute `reach = reachable(grid, t, 4, 1, {})` and `hi.show(standableTiles(reach, []), 'move')`; set `hud.textContent = 'Tile ' + t.x + ',' + t.y + '  h=' + getTile(grid, t.x, t.y).h + '  type=' + getTile(grid, t.x, t.y).type`.
- `window.addEventListener('resize', scene.resize)`.
- Loop: `function frame() { scene.render(); requestAnimationFrame(frame); } frame();`
Done when `npm run build` passes.
