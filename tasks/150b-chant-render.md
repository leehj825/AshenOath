milestone: M13
check: grep -q 'export function createChantRenderer' src/map/chantRenderer.js && grep -q 'getChantZones' src/map/chantRenderer.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Create ONLY `src/map/chantRenderer.js` (three). `export function createChantRenderer(scene, grid)` returns `{ update(state), dispose() }`.
update: remove old meshes, then for each zone from `getChantZones(state)` ('../core/chantZones.js') add a flat translucent square slightly above the tile top (player team orange, enemy team purple, opacity 0.4, depthWrite false). Use `tileTopY` from './mapRenderer.js' and `tileToWorld`, `getTile` from './grid.js'. Share one geometry and one material per team. dispose removes meshes and disposes them. Put colors in CONFIG.highlight (src/config.js): chantPlayer, chantEnemy.
