milestone: M22
check: node tools/accept5.mjs mapNoZFight && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Move/attack highlight planes and rings can flicker against tile tops at low camera angles. Edit ONLY src/map/highlights.js (read it with Grep for 'position.set', 'MeshBasicMaterial', 'PlaneGeometry'). Raise the plane y offset from +0.02 to +0.035 and give every highlight material polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2 and depthWrite:false. Do not change sizes or colors.

If nothing needs fixing, make ONE tiny harmless edit: append the line "202c-hl-depth verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
