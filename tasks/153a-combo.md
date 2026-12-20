milestone: M13
check: node tools/accept2.mjs combo
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit `src/combat/actions.js` and `src/config.js` only.
config.js: add `combo: Object.freeze({ flank: 1.3, chant: 1.25 })`.
actions.js: `export function comboMult(state, attacker, target)` returns a number: multiply by flank if an alive unit of attacker's team (not attacker) stands at (2*target.x - attacker.x, 2*target.y - attacker.y) and |attacker-target| manhattan is 1; multiply by chant if target.chant is truthy. In `calcDamage`, apply it to every return path (multiply before Math.round).
