milestone: M3
Edit `src/combat/skills.js` (pure, short; read it fully). Add the import `import { getSkill } ...` only if missing, and APPEND this export:
- `useSkill(state, unit, skillId, tx, ty)` -> `{ ok: true, chanting: boolean, amount?: number }` or `{ ok: false, reason }`.
 1. If `!canUseSkill(unit, skillId)` -> `{ ok:false, reason:'cannot use' }`.
 2. `target` = the unit in `getSkillTargets(state, unit, skillId)` whose x,y equal tx,ty; if none -> `{ ok:false, reason:'invalid target' }`.
 3. Pay cost: `unit.mp -= skill.mp`. Set `unit.acted = true`.
 4. If `skill.chant` is true: `unit.chant = { skillId, tx, ty }`; push `unit.name + ' begins chanting ' + skill.name` to `state.log`; return `{ ok:true, chanting:true }`.
 5. Otherwise (instant 'heal'): `amount = min(target.maxHp - target.hp, unit.mag + skill.power)`; `target.hp += amount`; push `unit.name + ' heals ' + target.name + ' for ' + amount` to `state.log`; return `{ ok:true, chanting:false, amount }`.
Create `tests/skills-use.test.js` (`createGrid(8,8)`, `createState`, `createUnit`):
 - mage (mp 20) at (0,0), goblin at (3,0): useSkill fireball at 3,0 -> ok, chanting true, mage.mp 12, mage.acted true, mage.chant equals {skillId:'fireball',tx:3,ty:0}, goblin hp unchanged.
 - a second call returns reason 'cannot use'.
 - target tile (5,5) with no unit -> reason 'invalid target' and mage.mp still 20, acted false.
 - cleric (mag 8) at (0,0), warrior at (2,0) hp 5 of 40: heal -> amount 16, warrior hp 21, cleric mp 10; warrior hp 38 -> amount 2 and hp 40.
Done when `npm test` passes.
