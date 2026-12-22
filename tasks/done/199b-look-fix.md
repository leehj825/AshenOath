milestone: M19
check: node tools/accept5.mjs hybridLookA && node tools/accept5.mjs hybridLookB && node tools/accept5.mjs fallenLook && node tools/accept5.mjs lookScale
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Audit the per-job decorations and per-character colour/height in src/entities/unitMesh.js (grep for jobId and charId; read only those ranges). Fix overlapping or misplaced decorations (rune band, potion belt, hood, paladin, spell sniper, oathguard, ash priest, fallen Seren) so each sits on the body after the limb fix, and make sure decorations are not added twice when the mesh is rebuilt.
If nothing needs fixing, make ONE tiny harmless edit: add the line "199b-look-fix verified" to DEV_STATUS.md so the task counts as changed.
