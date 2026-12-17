milestone: M2
Overwrite `src/main.js` (keep under 110 lines; read the current file first, it is short). Replace the M1 click demo with a playable skirmish. Keep the same scene/map/highlighter/picker setup.
Additional imports: `createState, unitAt, aliveUnits, createUnit` from './core/state.js'; `getMoveTiles, moveUnit, getAttackTargets, attackUnit, waitUnit` from './combat/actions.js'; `startPhase, endPhase, isPhaseOver, checkWinner` from './core/turnManager.js'; `decideAction` from './entities/enemyAI.js'; `createUnitMesh, placeUnitMesh, setUnitMeshState` from './entities/unitMesh.js'; `createHud` from './ui/hud.js'.
Setup:
- Units: warrior 'p1' (1,9), dwarf 'p2' (2,10), archer 'p3' (0,10), rogue 'p4' (3,9); enemies goblin 'e1' (8,2), goblin 'e2' (9,3), orc 'e3' (10,1), goblin_archer 'e4' (9,1). Use names from `createUnit(id, classId, x, y)`.
- `state = createState(grid, units)`; `startPhase(state, 'player')`.
- A `meshes` Map id -> mesh made via `createUnitMesh`, added to the scene, placed with `placeUnitMesh`.
- `hud = createHud(document.getElementById('hud'))`. The `#hud` element has `pointer-events:none` in CSS, so createHud's inline style overrides it.
Interaction (player phase only; ignore clicks when `state.phase !== 'player'` or `state.winner`):
- State var `selected` (unit or null) and `mode` ('idle' | 'move' | 'attack').
- Click on a tile (via `pick`): if it holds an alive player unit that has not acted: `selected = it`, show `getMoveTiles` as 'move' highlights and, if `getAttackTargets` is non-empty, also show targets as 'attack'. (highlighter shows one kind at a time: show move tiles; if the unit already moved, show attack targets instead.)
- If `selected` and the clicked tile is in `getMoveTiles(state, selected)`: call `moveUnit`, then show `getAttackTargets` as 'attack' highlights (or `hi.clear()` if none).
- If `selected` and the clicked tile holds an enemy in `getAttackTargets`: call `attackUnit`, then `selected = null`, `hi.clear()`.
- HUD buttons via `hud.onAction`: 'wait' -> if selected, `waitUnit(selected)`, selected = null, `hi.clear()`; 'end' -> mark every alive player unit acted, then `endPhase(state)` and run the enemy phase.
- After every action: `checkWinner(state)`; refresh all meshes (`placeUnitMesh` + `setUnitMeshState`); `hud.update(state, selected)`; if `state.phase==='player' && isPhaseOver(state)` call `endPhase(state)` and run the enemy phase.
Enemy phase `runEnemyPhase()`: for each alive enemy in order, `const d = decideAction(state, u)`; if `d.moveTo` call `moveUnit(state, u, d.moveTo.x, d.moveTo.y)`; if `d.attack` call `attackUnit(state, u, d.attack)`; `waitUnit(u)`; refresh meshes. Use `setTimeout` 350 ms between units. When done, `endPhase(state)` (back to player) and `hud.update`.
Done when `npm run build` and `npm test` pass.
