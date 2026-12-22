milestone: M21
check: node tools/accept5.mjs mapSize16 && npx vitest run && node tools/playthrough.mjs 1 && node tools/playthrough.mjs 2
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Grow the battle map from 12x12 to 16x16. Edit src/config.js (campaign block, read lines 88-120), src/map/mapgen.js (175 lines; read lines 20-60 and 100-170), and update ONLY the hard coded old-size numbers in existing tests (tests/mapgen.test.js, tests/config.test.js, tests/battleSetup.test.js, tests/state.test.js, tests/encounter.test.js, tests/reinforce.test.js and others that fail) without weakening their assertions.
- CONFIG.campaign.mapW = mapH = 16. Keep the layout relationship: the player starts shift down by 4 (y+4: [1,13],[2,14],[0,14],[0,13],[1,14],[3,13]), the enemy area shifts right by 4 (x0 11, x1 15, y0 0, y1 4), spawns shift right by 4 ([15,0],[14,0],[15,1],[15,2]). Players start bottom-left, enemies top-right.
- mapgen.js: inPlayerArea must become x 0..3, y 12..15 (derive from mapH instead of constants), the connectivity flood starts from playerStarts[0] instead of the hard coded (1, 9) and the target from the enemy area centre instead of [9,2]. Scale the obstacle count (6-10 -> 12-20), hill count (3-6 -> 6-11) and terrain patches by about area ratio 1.8, and guarantee at least 2 braziers still.
- Run npx vitest run, fix only tests that hard code old size/coordinates. Check mapSize16 verifies bounds, unblocked starts/spawns and connectivity over 40 maps.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201h-map-size verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
