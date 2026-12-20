milestone: M13
check: node tools/accept2.mjs zones
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Create ONLY the pure file `src/core/chantZones.js` (no three, no DOM).
`export function getChantZones(state)`: for every alive unit with `unit.chant`, take `getSkill(unit.chant.skillId)` ('../entities/skills.js') and return one `{ x, y, team, casterId }` per in-bounds tile with manhattan distance <= (skill.radius ?? 0) from (chant.tx, chant.ty). `manhattan`, `inBounds` come from '../map/grid.js'.
