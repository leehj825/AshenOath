milestone: M8
check: node tools/accept.mjs backstab
OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if this intended change breaks it). All in-game text is Korean. Touch only the files named below; small targeted Edits. Start editing quickly.
Done ONLY when `npm test`, `npm run build` and the `check:` command above all pass. Run the check yourself. Never edit tools/.
Edit `src/combat/actions.js`, `src/config.js`. unit.facing: 0=north(y-1),1=east(x+1),2=south(y+1),3=west(x-1). moveUnit sets facing from the last path step; attackUnit turns attacker toward the target (before damage) and, after damage, a surviving target turns toward the attacker. calcDamage multiplies by CONFIG.facing {rear:1.3, side:1.15}: attacker on the side the target faces = front (x1), opposite side = rear, otherwise side. Undefined facing = x1.
