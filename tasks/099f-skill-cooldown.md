milestone: M8
check: node tools/accept.mjs cooldown
OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if this intended change breaks it). All in-game text is Korean. Touch only the files named below; small targeted Edits. Start editing quickly.
Done ONLY when `npm test`, `npm run build` and the `check:` command above all pass. Run the check yourself. Never edit tools/.
Edit `src/entities/skills.js`, `src/combat/skills.js`, `src/core/turnManager.js`. Skills get `cd` (powerStrike 2, shieldBash 2, piercingShot 2, daggerThrow 1, crushBlow 3, rainArrow 3, assassinate 3, rally 2, others 0). useSkill sets unit.cooldowns[skillId]=cd; canUseSkill is false while >0; startPhase(state,team) decrements that team's cooldowns by 1 (unit.cooldowns may be undefined).
