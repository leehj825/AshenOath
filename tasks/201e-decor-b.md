milestone: M21
check: node --import ./tools/pngstub.mjs tools/accept5.mjs decorPropsB && node --import ./tools/pngstub.mjs tools/accept5.mjs decorPropsA && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Continue src/map/decor.js (edit ONLY this file): same multi-part Group prop treatment for zones fortress and throne.
- fortress: broken wall segment (3 stacked boxes with gaps), toppled pillar (cylinder lying on side + base box), brazier (cylinder bowl + emissive cone flame; blocked tile), weapon rack (boxes), rubble.
- throne: obsidian spikes (several tall thin cones), lava crack (flat emissive boxes), shattered pillar (stacked cylinders of different widths, blocked tile), skull pile.
Props are Groups with at least 3 meshes, shared geometries/materials, disposables tracked. Deterministic variety from x,y. decorPropsA must still pass.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201e-decor-b verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
