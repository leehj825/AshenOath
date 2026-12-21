milestone: M16
check: grep -q 'npc' src/core/enemyRunner.js || grep -q 'npc' src/entities/enemyAI.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Make enemies threaten the refugee in escort battles. Use Grep in src/entities/enemyAI.js for pickFoe and selectTarget (lines about 22-60). Edit ONLY src/entities/enemyAI.js: in pickFoe, when any foe has foe.npc, prefer the nearest npc foe if it is within (unit.mov + unit.rangeMax) manhattan distance, otherwise keep current behaviour. Keep the 'chanting' priority first. In selectTarget, if the list contains an npc, return it.
