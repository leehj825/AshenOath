milestone: M8
check: node tools/accept.mjs counter
OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if this intended change breaks it). All in-game text is Korean. Touch only the files named below; small targeted Edits. Start editing quickly.
Done ONLY when `npm test`, `npm run build` and the `check:` command above all pass. Run the check yourself. Never edit tools/.
Edit `src/combat/actions.js`. CONFIG.counter {range, damageMult} already exists. In attackUnit: if the target survives, is not chanting, the two are within CONFIG.counter.range (manhattan) and that distance is within the target's rangeMin..rangeMax, the target hits back for max(1, round(calcDamage(state,target,attacker)*damageMult)). Attacker can die. Push a log line and return `counterDamage` (0 if none). Skills never trigger counters.
