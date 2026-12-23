milestone: M21
check: node tools/accept5.mjs mapCfg16 && npx vitest run tests/config.test.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 1 of 3 of growing the battle map from 12x12 to 16x16. Edit ONLY src/config.js (campaign block, read lines 88-120). Do not touch mapgen.js or tests yet (later tasks do).
- CONFIG.campaign.mapW = mapH = 16. Keep the layout relationship: player starts shift down by 4 (y+4): [1,13],[2,14],[0,14],[0,13],[1,14],[3,13]; enemyArea becomes x0 11, y0 0, x1 15, y1 4; spawns shift right by 4: [15,0],[14,0],[15,1],[15,2]. Players start bottom-left, enemies top-right.
- If tests/config.test.js hard codes the old 12 or old coordinates, update only those numbers. Other test files may fail for now; ignore them.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201h1-map-config verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
