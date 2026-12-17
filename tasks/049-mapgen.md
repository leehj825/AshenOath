milestone: M5
Create `src/map/mapgen.js` (pure). Imports: `createGrid, setTile, getTile, neighbors4` from './grid.js'; `makeRng, randInt` from '../core/rng.js'; `CONFIG` from '../config.js'.
Export `generateMap(seed, themeId)` -> grid of `CONFIG.campaign.mapW x mapH` (12x12). Deterministic per (seed, themeId). Steps:
1) `rng = makeRng(seed)`. Base tile type by theme: ashfield 'grass', thornwood 'grass', crypt 'stone', fortress 'stone', throne 'floor' (unknown theme -> 'floor'). Set every tile's type to it.
2) Obstacles: place `randInt(rng, 6, 10)` blocked clusters; each cluster picks a random center (x in 0..11, y in 0..11) and marks the center and 0-2 random 4-neighbors via `setTile(grid, x, y, { type: theme === 'crypt' ? 'water' : 'wall', h: 1, blocked: true })` (type 'water' with h 0 for crypt).
3) Hills: `randInt(rng, 3, 6)` tiles get `{ type: 'stone', h: 1 }` (only if not blocked).
4) Safe zones: force every tile with x in 0..3 and y in 8..11 (player area) and every tile with x in `enemyArea.x0..x1` and y in `y0..y1` (enemy area) to `{ blocked: false, h: 0 }` keeping the base type; also force every tile listed in `CONFIG.campaign.spawns` the same way.
5) Connectivity: after steps 1-4, flood fill (BFS over `neighbors4`, only non-blocked tiles) from (1,9). While any non-blocked tile in the enemy area is unreachable, un-block (set `{ blocked: false, h: 0 }`) one blocked tile adjacent to the reached region that is closest (manhattan) to (9,2), then flood again. Stop after 60 iterations.
Create `tests/mapgen.test.js`: size 12x12; same seed+theme twice gives equal tiles (JSON.stringify equal); different seeds differ for at least one of seeds 1..5; player area and enemy area tiles are never blocked for seeds 1..30 across all 5 themes; for seeds 1..30 a flood fill from (1,9) reaches (9,2); every spawn tile is non-blocked; theme 'crypt' base type is 'stone' somewhere unblocked and 'ashfield' has 'grass'.
Done when `npm test` passes.
