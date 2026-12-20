milestone: M11
check: test -f src/map/intentRenderer.js && grep -q 'createIntentLines' src/core/battleView.js && grep -q 'getIntents' src/core/battleView.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 60 lines. All UI text is Korean.

Show which ally each enemy is going to attack.
Create `src/map/intentRenderer.js`: `export function createIntentLines(scene, grid)` returning `{ update(state, intents), dispose() }`. For each intent draw a red line from above the enemy to above the target plus a small red cone at the target end. Skip enemies hidden by fog (their mesh is invisible; check how `src/map/fogRenderer.js` decides). Take tile-to-world positions the same way `placeUnitMesh` in `src/entities/unitMesh.js` does. Dispose geometries and materials on every update.
In `src/core/battleView.js`: create it, call `update(state, state.phase === 'player' ? getIntents(state) : [])` inside `refresh`, and dispose it in `dispose`.
