milestone: M1
Overwrite `src/map/pathfinding.js` (pure). Imports: `getTile, neighbors4, tileKey` from './grid.js'.
Export `reachable(grid, start, move, jump, opts = {})` -> `Map` from key (`tileKey(x,y)`) to `{ x, y, cost, from }` where `from` is the previous key or `null` for the start tile. The start tile is included with cost 0.
Algorithm: BFS using a queue. From tile A you may step to a neighbor B (neighbors4) only if ALL are true:
 1. B not already in the result.
 2. `getTile(B).blocked` is false.
 3. `Math.abs(B.h - A.h) <= jump`.
 4. `cost(A) + 1 <= move`.
 5. B holds no enemy unit. `opts.units` is an optional array of units `{x, y, team}`, `opts.team` is the mover's team. An enemy = a unit whose team differs from `opts.team`. If `opts.units` is missing, there are no units.
Allies (same team) do not block passing.
Do NOT implement ZOC yet. Do NOT exclude ally-occupied tiles yet.
Create `tests/pathfinding.test.js` using `createGrid` and `setTile`:
 - open 5x5 grid, start (2,2), move 2: result has 13 tiles (diamond), includes (2,0) and (4,2), excludes (0,0).
 - blocked tile at (3,2): key '3,2' is absent, and (4,2) is absent for move 2.
 - tile (2,1) with h = 2 and jump 1 is absent; with jump 2 it is present.
 - enemy unit at (2,1) (opts.team 'player', unit team 'enemy'): '2,1' is absent. Ally at (2,1): present.
Done when `npm test` passes.
