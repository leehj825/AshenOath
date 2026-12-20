milestone: M12
check: node tools/accept.mjs scars
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 70 lines. All UI text is Korean.

Create ONLY the pure file `src/entities/scars.js` (no three, no DOM).
`export const SCARS` keyed by id `{ id, name, desc, delta }` (desc: one short Korean line with gain and cost):
- burn '화상 흉터': { res: 3 }, and healing received x0.75
- blade '칼자국': { def: 2, maxHp: -4 }
- deathdoor '죽음의 문턱': { atk: 2, res: -2 }
`export function applyScars(unit)`: add the delta of every id in `unit.scars ?? []`; clamp def and res to >= 0, atk and maxHp to >= 1; set unit.hp = unit.maxHp. Do nothing if there are no scars.
`export function healMult(unit)`: 0.75 if unit.scars includes 'burn', else 1.
`export function awardScars(state)`: for every unit with team 'player': if `!unit.alive` the scar is 'deathdoor'; else if `unit.hp <= unit.maxHp * 0.25` it is 'burn' when `unit.lastHit === 'fire'`, otherwise 'blade'; else none. Give it only if the unit does not have it and has fewer than 2 scars (push to `unit.scars`). For each new scar make the string `${unit.name}: ${SCARS[id].name}`, push it to `state.log` and to `state.news` (create the array if missing). Return the array of new strings.
