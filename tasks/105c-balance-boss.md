milestone: M8
check: node tools/accept.mjs balance
OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if this intended change breaks it). All in-game text is Korean. Touch only the files named below; small targeted Edits. Start editing quickly.
Done ONLY when `npm test`, `npm run build` and the `check:` command above all pass. Run the check yourself. Never edit tools/.
The bosses are far too hard. Edit ONLY numbers in `src/entities/classes.js` (ogre, ash_knight, ash_lord) and `src/config.js` (campaign.zoneScale) and/or the boss poolCount in `src/core/encounter.js` until the check passes. Do not change combat rules.
