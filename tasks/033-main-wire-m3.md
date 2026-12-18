milestone: M3
Edit `src/main.js` ONLY for these 3 small changes. Use Grep to find the import block, the units setup block, and the render `frame()` function; read only those line ranges with offset/limit (never the whole file). Do not touch anything else.
1) Imports: add `createEffects` from './combat/effects.js'.
2) Units: replace the player list with all 6: warrior 'p1' (1,9), dwarf 'p2' (2,10), archer 'p3' (0,10), mage 'p4' (0,9), cleric 'p5' (1,10), rogue 'p6' (3,9). Enemies: goblin 'e1' (8,2), goblin 'e2' (9,3), orc 'e3' (10,1), goblin_archer 'e4' (9,1), goblin_shaman 'e5' (10,3).
3) After the scene/grid is created add `const fx = createEffects(scene, grid)`. In `frame()` compute dt with `performance.now()` and call `fx.update(dt)` before `scene.render()`.
Done when `npm run build` and `npm test` pass. Stop after that; do not implement anything else.
