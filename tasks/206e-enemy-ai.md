milestone: M26
check: npx vitest run
Do NOT write new tests; existing tests must pass (update an existing test only if it hard-codes the old numbers you changed). Grep first and Read only the ranges you need with offset/limit. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Balance numbers come from the headless sim: run `node tools/balance.mjs` to see win rates (writes BALANCE_REPORT.md).

Part 5/7: make enemy AI smarter in src/entities/enemyAI.js (181 lines; Read it in two chunks). Enemies should (1) prefer attacking low-DEF casters/healers when several targets are in reach, (2) not step into a tile adjacent to two or more player units if a safer attack tile exists. Keep the exported function names and signatures decideAction/decideCast unchanged. tests/enemyAI.test.js must still pass.

If nothing needs fixing, make ONE tiny harmless edit: append the line "206e-enemy-ai verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md).
