milestone: M12
check: node tools/accept.mjs oathwire
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 15 lines. All UI text is Korean.

Edit ONLY `src/combat/actions.js`. Rename the existing `export function calcDamage` to a non-exported `baseDamage` (do not change its body). Then add
`export function calcDamage(state, attacker, target) { return Math.max(1, Math.round(baseDamage(state, attacker, target) * oathMult(state, attacker, target))); }`
importing `oathMult` from '../entities/oaths.js'.
