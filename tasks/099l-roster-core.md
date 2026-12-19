milestone: M8
check: node tools/accept.mjs roster
OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if this intended change breaks it). All in-game text is Korean. Touch only the files named below; small targeted Edits. Start editing quickly.
Done ONLY when `npm test`, `npm run build` and the `check:` command above all pass. Run the check yourself. Never edit tools/.
Create `src/core/roster.js` (pure): collectRoster(units) -> [{id,level,exp,equipment,branch}] for team player (dead units too); applyRoster(units, roster) replays levels through grantExp from src/core/growth.js, then promote() if branch (entities/promotions.js), then applyEquipmentStats (core/equipment.js), then hp=maxHp, mp=maxMp, and restores exp. Store the branch id in promote() as unit.branch (edit promotions.js). Call applyRoster(campaign.roster) in `src/core/battleSetup.js` before startPhase (baseAtk/baseDef must be set after it).
