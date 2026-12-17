# ARCHITECTURE — Ashen Oath (worker reference, keep short)

Three.js + Vite, plain JS ES modules. Tests: vitest, files in `tests/*.test.js`. Numbers and data: `GAME_DATA.md` is the source; code reads them from `src/config.js` and `src/entities/classes.js`.

## PURE files (no `three`, no DOM; must have tests)
`src/config.js`, `src/map/grid.js`, `src/map/demoMap.js`, `src/map/pathfinding.js`,
`src/entities/classes.js`, `src/entities/enemyAI.js`, `src/core/state.js`, `src/core/turnManager.js`, `src/combat/actions.js`,
`src/entities/skills.js`, `src/combat/skills.js`, `src/core/torch.js`, `src/core/reinforce.js`, `src/core/camp.js`, `src/entities/campTalks.js`,
`src/core/rng.js`, `src/map/mapgen.js`, `src/entities/zones.js`, `src/core/encounter.js`, `src/core/campaign.js`, `src/core/battleSetup.js`, `src/core/save.js`, `src/entities/story.js`

## RENDER files (may import `three` / use DOM; no tests)
`src/core/scene.js`, `src/map/mapRenderer.js`, `src/map/picking.js`, `src/entities/unitMesh.js`, `src/combat/effects.js`, `src/ui/hud.js`, `src/ui/dialogue.js`, `src/ui/screens.js`, `src/main.js`, `src/map/worldMap.js`, `src/map/fogRenderer.js`, `src/core/battleController.js`, `src/core/battleView.js`, `src/core/enemyRunner.js`

## Conventions
- Coordinates: tile `(x, y)` on the grid, `x` right, `y` down. World space: `world.x = x*TILE`, `world.z = y*TILE`, `world.y = h*HEIGHT_STEP`.
- Grid: `{ w, h, tiles }`, `tiles` is a flat array, index `y*w + x`. Tile: `{ type, h, blocked }`.
- Unit: `{ id, name, classId, team: 'player'|'enemy', x, y, hp, maxHp, mp, maxMp, atk, def, mag, res, mov, jump, zoc, acted, moved, chant: null|{...}, alive }`.
- State is plain objects. Pure functions take state and return results or mutate the passed object as stated in the task. No globals, no classes unless the task says so.
- Teams: `'player'` and `'enemy'`. Directions order: up(0,-1), right(1,0), down(0,1), left(-1,0).
- Render code reads state; it never changes game rules.
- Skills: unit has `skills: string[]` (ids from `src/entities/skills.js`). Chant: `unit.chant = { skillId, tx, ty }`. `state.events` = array of resolved chant events from the last `startPhase`.
- State (M4+): `state.torch`, `state.spawns: [{x,y}]`, `state.reinforced`, `state.campsLeft`, `state.rng` (function returning [0,1)).
- Randomness: pure functions take an `rng` function (returns [0,1)); never call Math.random directly except as a default value.
- Visibility key: `'x,y'` strings (`tileKey`).
- Battle flow (M5): `src/main.js` handles title/world/battle modes; `createBattle(...)` in `battleController.js` owns one battle (input, enemy phase via `enemyRunner.js`, rendering via `battleView.js`) and is disposed when it ends.
- Campaign object: `{ zoneIndex, nodeIndex, cleared[], finished, endlessUnlocked, endless, depth, battles }` (see `src/core/campaign.js`). Save via `src/core/save.js` with an injected storage.
