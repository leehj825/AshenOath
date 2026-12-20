milestone: M14
check: grep -q 'syncUnits(' src/core/battleView.js && grep -q 'motion.update(' src/core/battleView.js && npm run build --silent
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/core/battleView.js`. Use `createMotion` (src/core/motion.js) and `syncUnits` (src/core/motionSync.js).
In refresh(): build items for all units (pos = the same world position placeUnitMesh uses: tileToWorld(x,y) and tileTopY(tile)) and call syncUnits BEFORE placing. Then call placeUnitMesh only when `!motion.busy(mesh)`. After setUnitMeshState, if motion.busy(mesh) set mesh.visible = true. Do not overwrite the scale of a busy mesh (call setUnitMeshState only when not busy, or restore scale).
On the very first creation loop call syncUnits once so snapshots exist. In update(dt) call motion.update(dt). Return `motion` from createBattleView.
