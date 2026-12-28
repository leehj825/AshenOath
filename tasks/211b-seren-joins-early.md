milestone: M31
check: npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need with offset/limit; do not read the entire file. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies; characters are built from code (THREE primitives via src/entities/rig/figure.js buildFigure), never image sprites. Keep exported names and data shapes unchanged. Work in small steps and finish within 20 minutes.

Part 2/4: more heroes in battle from the start. Seren (joinZone 0) currently joins only at the END of zone 0, so the first battles have just 카일런 and 브란.
1) src/core/partyFlow.js line 7: change the seren_join event to at: { zone: 0, when: 'start' }. Read only lines 1-20 using offset/limit; do not read the entire file.
2) src/entities/partyStory.js: Grep seren_join (line ~5) and make sure the join dialogue reads naturally when it plays at the START of the first battle zone (카일런 and 브란 meet 세렌 on the way; she is a young cleric). Rewrite only those lines if they say "after the battle"; each line a plain string under 40 characters, speakers only 카일런, 브란, 세렌, 내레이션.
3) Make sure the first battle still starts correctly with 3 party members (CONFIG.campaign.playerStarts in src/core/battleSetup.js has enough start tiles; Grep it) and the encounter scaling (scaleEnemyDescs) is not too hard: if zone-0 enemy count is based on party size, keep it playable.
4) Existing tests that expect 2 starting members or the old event timing may need a minimal expectation update; change only the numbers/timing, nothing else.
Check with: node tools/check_units.mjs && node tools/smoke_battle.mjs && npx vitest run
If nothing needs fixing, append "211b verified" to AUDIT_LOG.md (NEVER DEV_STATUS.md).
