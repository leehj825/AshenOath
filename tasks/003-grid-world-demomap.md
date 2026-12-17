milestone: M1
Two small files.
1) Append to `src/map/grid.js` (do not change existing code; read only the last 15 lines using offset/limit; do not read the entire file): add `import { CONFIG } from '../config.js';` at the TOP of the file, and a new export
`tileToWorld(x, y, h = 0)` -> `{ x: x * CONFIG.TILE, y: h * CONFIG.HEIGHT_STEP, z: y * CONFIG.TILE }`.
2) Create `src/map/demoMap.js` (pure). Import `createGrid, setTile` from './grid.js'. Export `createDemoMap()` returning a 12x12 grid built like this:
 - first, every tile is type 'grass' (setTile type only).
 - a stone ridge: for x in 4..7, y = 5 -> `{ type: 'stone', h: 1 }`.
 - a high platform: x 5..6, y 4 -> `{ type: 'stone', h: 2 }`.
 - walls (blocked): x = 3, y in 2..4 -> `{ type: 'wall', h: 1, blocked: true }`.
 - water (blocked): x in 8..9, y in 8..9 -> `{ type: 'water', h: 0, blocked: true }`.
Create `tests/demoMap.test.js`: grid is 12x12; tile (3,3) is blocked wall; tile (5,4).h === 2; tile (0,0).type === 'grass'; `tileToWorld(2, 3, 2)` equals `{x:2, y:1, z:3}`.
Done when `npm test` passes.
