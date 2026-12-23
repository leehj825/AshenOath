milestone: M21
check: npx vitest run && node tools/accept5.mjs mapSize16 && node tools/playthrough.mjs 1 && node tools/playthrough.mjs 2
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 3 of 3 of the 16x16 battle map (config.js and mapgen.js are already 16x16). Run npx vitest run and update ONLY hard coded old-size numbers/coordinates (12x12, [1,9], [11,0], etc.) in the failing existing tests (e.g. tests/mapgen.test.js, battleSetup.test.js, state.test.js, encounter.test.js, reinforce.test.js) without weakening their assertions. If a source file (not test) still hard codes the old size and breaks a test or tools/playthrough.mjs, fix that source with the smallest edit (grep for '12' near map width/height, '11' as max index). Read only the failing test lines.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201h3-map-tests verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
