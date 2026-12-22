milestone: M19
check: node tools/accept6.mjs abilities && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Polish the skill learning screen (src/ui/partyScreen.js or src/ui/growthPanel.js; grep jp and learn; read only those ranges). Show current JP vs cost, mark learned/mastered skills, and disable and explain (Korean text) skills the unit cannot afford.
If nothing needs fixing, make ONE tiny harmless edit: add the line "199e-skill-learn-ui verified" to DEV_STATUS.md so the task counts as changed.
