milestone: M21
check: node tools/accept5.mjs unitScale && node tools/accept5.mjs readyRing && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Make units smaller so the map feels bigger. Edit src/config.js (add top-level CONFIG.unitScale = 0.65, next to TILE) and src/entities/unitMesh.js (baseScale computation at line ~253: multiply by CONFIG.unitScale; read lines 245-258 only).
Then grep src for places that place things above units using fixed heights (HP bars, damage numbers, labels, selection markers, projectile/cast effect origins, e.g. grep -rn "1\.[0-9]" src/core/battleView.js src/ui src/combat | head) and multiply those heights by CONFIG.unitScale only where it clearly is a unit-relative height. Do not touch tile sizes, picking or camera in this task. The ready ring from 201a is a child of the unit group so it scales automatically; keep it readable (it may use a slightly larger radius if it looks tiny).

If nothing needs fixing, make ONE tiny harmless edit: append the line "201i-unit-scale verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
