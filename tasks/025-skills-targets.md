milestone: M3
Overwrite `src/combat/skills.js` (pure). Imports: `getSkill` from '../entities/skills.js'; `manhattan` from '../map/grid.js'. (More functions are added by later tasks, so keep everything as named exports.)
Export:
- `canUseSkill(unit, skillId)` -> boolean. True only if: unit.alive, !unit.acted, `unit.skills.includes(skillId)`, the skill exists, `unit.mp >= skill.mp`, and `unit.chant === null`.
- `getSkillTargets(state, unit, skillId)` -> array of unit objects that are valid targets from the unit's CURRENT tile. Empty array if `canUseSkill` is false. Candidates are alive units whose manhattan distance to the caster is between `skill.rangeMin` and `skill.rangeMax` inclusive. For kind 'damage': only units of a different team. For kind 'heal': only units of the same team with `hp < maxHp` (the caster itself counts, distance 0 is allowed ONLY if skill.rangeMin is 0, so with rangeMin 1 the caster is not a target).
Create `tests/skills-targets.test.js` (use `createGrid(8,8)`, `createState`, `createUnit` from '../src/core/state.js'):
 - mage at (0,0), goblin at (3,0): getSkillTargets 'fireball' returns [goblin]; goblin at (1,0) (distance 1) returns []; goblin at (6,0) (distance 6) returns [].
 - mage with mp 7 -> canUseSkill false; mage with acted true -> false; mage with chant set to `{skillId:'fireball',tx:3,ty:0}` -> false; warrior -> false for 'fireball'.
 - cleric at (0,0), warrior at (2,0) with hp 10 -> heal targets [warrior]; warrior at full hp -> []; an enemy goblin at (1,0) is never a heal target.
Done when `npm test` passes.
