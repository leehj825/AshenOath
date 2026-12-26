milestone: M26
check: node tools/playthrough.mjs && npx vitest run
Do NOT write new tests; existing tests must pass (update an existing test only if it hard-codes the old numbers you changed). Grep first and Read only the ranges you need with offset/limit. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Balance numbers come from the headless sim: run `node tools/balance.mjs` to see win rates (writes BALANCE_REPORT.md).

Part 7/7: run the full-campaign sim and record results. Run 'node tools/playthrough.mjs' and 'node tools/balance.mjs' (do not edit them). Then append a section '## M26 result' to BALANCE_REPORT.md with the new win-rate table from balance.mjs and 3 lines of observations in Korean. Only edit BALANCE_REPORT.md.

If nothing needs fixing, make ONE tiny harmless edit: append the line "206g-full-playthrough verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md).
