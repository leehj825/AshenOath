milestone: M3
Edit `src/entities/enemyAI.js` (about 60 lines; read it fully). Two changes:
1) Add `import { getSkill } from './skills.js'; import { canUseSkill, getSkillTargets } from '../combat/skills.js';`.
2) Target priority: wherever the AI chooses among attack targets (the "lowest hp" rule), prefer targets with `chant !== null` first, then lowest hp, then first in order. Put this in a small helper `pickTarget(list)` in the same file.
3) Append export `decideCast(state, unit)` -> `{ skillId, tx, ty } | null`. For each skill id in `unit.skills` in order whose `getSkill(id).kind === 'damage'` and `canUseSkill(unit, id)`: `targets = getSkillTargets(state, unit, id)`; if non-empty return `{ skillId: id, tx: t.x, ty: t.y }` for `t = pickTarget(targets)`. Otherwise return null. It does not move the unit and does not modify state.
Update `tests/enemyAI.test.js` by adding tests (`createGrid(8,8)`): a goblin adjacent to a mage with chant (hp 20) and a warrior (hp 5) attacks the mage; `decideCast` for a goblin_shaman (mp 16) with a warrior at distance 3 returns `{skillId:'fireball',tx,ty}` of the warrior; with the warrior at distance 1 returns null; with mp 4 returns null; for a goblin returns null; the chanting mage is chosen over a lower-hp warrior.
Done when `npm test` passes.
