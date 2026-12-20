milestone: M12
check: node tools/accept.mjs oaths
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 90 lines. All UI text is Korean.

Create ONLY the pure file `src/entities/oaths.js` (no three, no DOM).
`export const OATHS` = object keyed by id, each `{ id, name, desc, delta }` (desc: one short Korean line stating the gain AND the cost):
- steadfast '부동의 서약': delta { mov: -1 } and also sets zoc true; takes 30% less attack damage while 2 or more enemies are adjacent.
- lone '고독의 서약': delta {}; attacks deal x1.25 with no ally adjacent, x0.85 otherwise.
- fury '피의 서약': { atk: 4, def: -3 }
- ember '불씨의 서약': { mag: 4, maxHp: -6 }
- swift '바람의 서약': { mov: 1, def: -2 }
- mercy '자비의 서약': { mag: 2, res: 3, atk: -3 }
`export function applyOath(unit)`: if `OATHS[unit.oath]` exists, add delta to the unit; then clamp def, res, mag to >= 0 and atk, mov, maxHp to >= 1; set unit.hp = unit.maxHp. steadfast also sets unit.zoc = true. Otherwise do nothing.
`export function oathMult(state, attacker, target)`: returns a number, default 1. "Adjacent" = alive, not itself, max(|dx|,|dy|) <= 1. If attacker.oath === 'lone': multiply by 1.25 (no adjacent ally of attacker) or 0.85 (has one). If target.oath === 'steadfast' and target has >= 2 adjacent units of the other team: multiply by 0.7.
