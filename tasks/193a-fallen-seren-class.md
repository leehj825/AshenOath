milestone: M17
check: grep -q fallen_seren src/entities/classes.js
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Edit ONLY `src/entities/classes.js` (33 lines). Add enemy class `fallen_seren` via makeClass: name '타락한 세렌', team 'enemy', maxHp 70, maxMp 24, atk 6, def 6, mag 10, res 9, mov 4, jump 1, rangeMin 1, rangeMax 3, zoc false, skills ['heal','darkBolt']. Do not add it to any other list.
