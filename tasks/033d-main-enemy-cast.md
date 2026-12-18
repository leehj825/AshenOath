milestone: M3
Edit `src/main.js` ONLY. Use Grep to find `runEnemyPhase` and the imports; read only that function's line range with offset/limit (never the whole file).
1) Imports: `decideCast` from './entities/enemyAI.js' (add to the existing enemyAI import line if there is one); `useSkill` from './combat/skills.js' if not already imported.
2) In `runEnemyPhase`'s `step()`, right after the `if (!u.alive)` check: `const c = decideCast(state, u);` if `c` then `useSkill(state, u, c.skillId, c.tx, c.ty); waitUnit(u); checkWinner(state); refreshMeshes(); hud.update(state, selected); if (state.winner) return; setTimeout(step, 350); return;`. Otherwise keep the existing logic unchanged.
Done when `npm run build` and `npm test` pass. Stop after that.
