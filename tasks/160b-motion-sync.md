milestone: M14
check: node tools/accept3.mjs sync
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Create ONLY `src/core/motionSync.js` (no three import). Export `syncUnits(motion, items)`; items = [{mesh, unit, pos:{x,y,z}}] where pos is the world position of the unit's tile. Read `src/core/motion.js` for the API.
The previous snapshot {x, y, hp, alive} is kept in `mesh.userData.prev`. No snapshot: just store it (no motion).
First pass: every unit whose x or y changed → motion.hop(mesh, pos).
Second pass with `const wait = motion.longest() + 0.12`:
- alive unit (or died now) whose hp dropped: motion.knock(mesh, attackerFrom, wait) where attackerFrom = {x: mesh.position.x - 1, y: mesh.position.y, z: mesh.position.z}; push {unit, mesh, amount} to damaged.
- unit that was alive and is now dead: motion.die(mesh, () => { mesh.visible = false; }, wait); push {unit, mesh} to died.
Update every snapshot. Return {damaged, died}.
