milestone: M26
check: npx vitest run && node tools/balance.mjs
Do NOT write new tests; existing tests must pass (update an existing test only if it hard-codes the old numbers you changed). Grep first and Read only the ranges you need with offset/limit. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Balance numbers come from the headless sim: run `node tools/balance.mjs` to see win rates (writes BALANCE_REPORT.md).

Part 4/7: endless mode is 0% from depth 10. Target depth 10 about 50%, depth 20 about 20%, depth 30+ near 5%. Edit only CONFIG.campaign.endless in src/config.js (~line 98: scalePerDepth, baseCount, maxCount, bossEvery) and the scaling in src/core/encounter.js lines ~50-60. Likely scalePerDepth is too steep and count too high. Tune with node tools/balance.mjs.

If nothing needs fixing, make ONE tiny harmless edit: append the line "206d-endless-curve verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md).
