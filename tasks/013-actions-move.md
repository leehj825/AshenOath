milestone: M2
Overwrite `src/combat/actions.js` (pure). Imports: `reachable, standableTiles, pathTo` from '../map/pathfinding.js'; `unitAt` from '../core/state.js'.
Export:
- `getMoveTiles(state, unit)` -> array of `{x,y}` the unit can move to. Empty array if `unit.moved` or `!unit.alive`. Otherwise: `reach = reachable(state.grid, unit, unit.mov, unit.jump, { units: aliveUnitsList, team: unit.team })` where `aliveUnitsList = state.units.filter(u => u.alive && u !== unit)`; return `standableTiles(reach, aliveUnitsList)` and REMOVE the unit's own tile.
- `moveUnit(state, unit, x, y)` -> `{ ok: true, path }` or `{ ok: false, reason }`. Reason strings: 'dead', 'already moved', 'unreachable'. If valid: set `unit.x`, `unit.y`, `unit.moved = true`, and `path` = `pathTo(reach, x, y)` (compute reach the same way as above).
Create `tests/actions-move.test.js` (name it exactly that). Build state with `createGrid(6,6)`, `createState`, `createUnit` from '../src/core/state.js':
 - warrior (mov 4) at (0,0): getMoveTiles includes (2,2), excludes (3,3) (distance 6) and excludes its own tile.
 - moveUnit to (2,2) returns ok true, unit now at (2,2), moved true; a second moveUnit returns `{ ok:false, reason:'already moved' }`.
 - moveUnit to an unreachable (5,5) returns reason 'unreachable' and the unit did not move.
 - a goblin enemy standing at (1,0) blocks: warrior path to (2,0) must not pass (1,0) — assert `moveUnit(...,2,0).path` does not contain {x:1,y:0}.
Done when `npm test` passes.
