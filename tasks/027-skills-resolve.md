milestone: M3
Edit `src/combat/skills.js` (pure; read only the first 10 lines for imports and the last 10 lines using offset/limit; do not read the entire file). Add `import { unitAt } from '../core/state.js';` if missing, and APPEND:
- `resolveChants(state, team)` -> array of events `{ casterId, targetId, skillId, damage, killed }` (targetId/damage null when fizzled). For each alive unit of `team` (in `state.units` order) with `unit.chant !== null`:
 - `skill = getSkill(unit.chant.skillId)`; `target = unitAt(state, tx, ty)`.
 - If target exists and `target.team !== unit.team`: `damage = max(1, unit.mag + skill.power - target.res)`; `target.hp = max(0, target.hp - damage)`; if hp is 0 set `target.alive = false`, killed true; if the target is still alive and has a chant, set `target.chant = null` and push '<name> chant interrupted' to `state.log`. If the target died, also set `target.chant = null`. Log `unit.name + ' casts ' + skill.name + ' on ' + target.name + ' for ' + damage`.
 - Otherwise it fizzles: log `unit.name + "'s " + skill.name + ' fizzles'`; event has targetId null, damage null, killed false.
 - Finally `unit.chant = null` and `unit.acted = true`.
 - Dead units with a leftover chant: set their chant to null and skip them.
- `cancelChant(state, unit)` -> if `unit.chant` is non-null: set it to null, push `unit.name + ' chant interrupted'` to `state.log`, return true; else false.
Create `tests/skills-resolve.test.js` (`createGrid(8,8)`, `createState`, `createUnit`): mage mag 11 casting at goblin (res 1) -> damage 16 (11+6-1), goblin hp 4; killed false; a goblin with hp 10 dies (alive false, killed true); goblin moved away from the tile -> fizzle, event targetId null; a player unit standing on the tile of a player mage's chant (friendly) -> fizzle; chant is null and acted true after resolve; resolveChants(state,'enemy') does not touch the player mage's chant; the target's own chant is cleared when it is hit and survives; cancelChant returns true then false.
Done when `npm test` passes.
