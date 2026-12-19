milestone: M8
check: node tools/accept.mjs ai
OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if this intended change breaks it). All in-game text is Korean. Touch only the files named below; small targeted Edits. Start editing quickly.
Done ONLY when `npm test`, `npm run build` and the `check:` command above all pass. Run the check yourself. Never edit tools/.
Edit `src/entities/enemyAI.js`, function decideAction: the approach loop never updates bestDist, so it picks an arbitrary tile. Pick the reachable tile with the smallest distance to the nearest foe.
