milestone: M4
Edit `src/main.js`. Use Grep to find `createState`, `hud.onAction`, the refresh function and imports; read the file in two halves with offset/limit (never the whole file at once). Keep the file under 200 lines. Changes:
1) Imports: `doCamp` from './core/camp.js'; `pickCampTalk` from './entities/campTalks.js'; `showDialogue, isDialogueOpen` from './ui/dialogue.js'; `createFog` from './map/fogRenderer.js'.
2) `createState(grid, units, { spawns: [{x:11,y:0},{x:10,y:0},{x:11,y:1},{x:11,y:2}] })`.
3) `const fog = createFog(scene, grid)`. At the END of the refresh function (after all `placeUnitMesh` / `setUnitMeshState` calls) call `fog.update(state, meshes)`. When the refresh function sees a unit without a mesh (reinforcements, ids like 'r0'), create the mesh with `createUnitMesh`, add it to the scene and store it in `meshes` before placing it.
4) `hud.onAction`: for 'camp': `const r = doCamp(state)`; if `r.ok`: `selected = null; hi.clear()`, refresh, then `showDialogue(pickCampTalk(state.rng).lines, () => {})`; if `r.reinforcement` also `fx.floatText(r.reinforcement.x, r.reinforcement.y, '증원!', '#ff9040')`. If not ok, log the reason with `console.warn`.
5) Ignore all tile clicks while `isDialogueOpen()`.
6) After the enemy phase finishes and a new round starts, if a unit was added this round (compare `state.reinforced` before and after `endPhase`) call `fx.floatText` at that unit with text '증원!' color '#ff9040'.
Done when `npm run build` and `npm test` pass.
