milestone: M2
Overwrite `src/entities/enemyAI.js` (pure). Imports: `getMoveTiles, getAttackTargets` from '../combat/actions.js'; `manhattan` from '../map/grid.js'.
Export `decideAction(state, unit)` -> `{ moveTo: {x,y} | null, attack: targetUnit | null }`. Rules, in this order:
1. `targets = getAttackTargets(state, unit)` from the current tile. If any: `attack` = the target with the lowest hp (tie -> first); `moveTo = null`.
2. Otherwise `tiles = getMoveTiles(state, unit)`. For each tile compute the attack targets it would have: temporarily set unit.x/y to the tile, call `getAttackTargets`, restore x/y. Pick the first tile (in array order) that has at least one target; `attack` = lowest-hp target from that tile.
3. Otherwise, move toward the closest alive player unit (smallest manhattan from the unit): choose the move tile with the smallest manhattan distance to that unit; if no tile is closer than the current tile, `moveTo = null`. `attack = null`.
4. If there are no alive player units: `{ moveTo: null, attack: null }`.
Never modify unit position permanently and never apply damage inside this function.
Create `tests/enemyAI.test.js` (`createGrid(8,8)` etc.): goblin adjacent to a warrior attacks it and moveTo is null; goblin 3 tiles away moves next to a warrior and attacks it (moveTo not null, attack is the warrior); goblin 7 tiles away moves closer (moveTo's distance to target < current) with attack null; among two adjacent targets with hp 5 and 20 it picks hp 5; unit position is unchanged after calling decideAction.
Done when `npm test` passes.
