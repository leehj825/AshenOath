milestone: M22
check: node tools/accept5.mjs mapNoZFight && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Depth precision: near=0.1 with far=200 makes distant surfaces flicker when zoomed out. Edit ONLY src/config.js: in CONFIG.camera set near to 0.5 and far to 160. Grep for 'near' first, read only the camera block (~lines 6-14). If a test asserts the old near/far values, update only those literal numbers in that test file.

If nothing needs fixing, make ONE tiny harmless edit: append the line "202b-cam-near verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
