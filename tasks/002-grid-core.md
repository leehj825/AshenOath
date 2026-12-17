milestone: M1
Overwrite `src/map/grid.js` (pure; no three). Named exports, exactly:
- `createGrid(w, h)` -> `{ w, h, tiles }`; `tiles` is a flat array of length w*h, index `y*w + x`; every tile is a NEW object `{ type: 'floor', h: 0, blocked: false }`.
- `inBounds(grid, x, y)` -> boolean.
- `getTile(grid, x, y)` -> tile or `null` when out of bounds.
- `setTile(grid, x, y, patch)` -> merges `patch` into the tile with Object.assign; does nothing if out of bounds; returns the grid.
- `tileKey(x, y)` -> string `"x,y"`.
- `neighbors4(grid, x, y)` -> array of in-bounds `{x, y}` in this order: up(0,-1), right(1,0), down(0,1), left(-1,0).
- `manhattan(ax, ay, bx, by)` -> number.
Create `tests/grid.test.js` (vitest, `import { describe, it, expect } from 'vitest'`) with tests: createGrid(3,2) has 6 tiles and distinct objects; getTile(-1,0) is null; setTile changes only one tile; neighbors4 at corner (0,0) of a 3x3 grid returns [{x:1,y:0},{x:0,y:1}] in that order; neighbors4 at (1,1) returns 4 entries in order; tileKey(2,5) === '2,5'; manhattan(0,0,3,4) === 7.
Done when `npm test` passes.
