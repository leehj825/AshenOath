milestone: M8
check: grep -q getBondBonus src/combat/actions.js
OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if this intended change breaks it). All in-game text is Korean. Touch only the files named below; small targeted Edits. Start editing quickly.
Done ONLY when `npm test`, `npm run build` and the `check:` command above all pass. Run the check yourself. Never edit tools/.
Edit `src/combat/actions.js`: in calcDamage apply getBondBonus (src/core/bond.js) using state.bonds: add atk bonus for a player attacker and def bonus for a player defender (allies = living units of the same team). state.bonds may be undefined.
