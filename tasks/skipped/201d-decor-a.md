milestone: M21
check: node --import ./tools/pngstub.mjs tools/accept5.mjs decorPropsA && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Make map props taller and more varied for zones ashfield, thornwood, crypt. Edit ONLY src/map/decor.js (114 lines, read all).
buildDecor currently puts one single mesh per prop. Change props into THREE.Group objects built from several boxy parts (BoxGeometry/ConeGeometry/CylinderGeometry with flatShading), at least 3 meshes per prop, reusing shared geometries/materials from makeGeos/mat so dispose still works (everything created goes into disposables). Examples:
- ashfield: dead tree (trunk box + two angled branch boxes), broken banner pole with torn cloth box, ash mound (stacked flattened boxes), rubble.
- thornwood: twisted thorn tree (trunk + 3 stacked cone foliage), thorn bush (3 small cones), mossy rock cluster.
- crypt: tomb stone (slab + base + cross box), bone pile, candle stand (cylinder + emissive small cone).
Blocked tiles get the tall prop (about 1.0-1.4 tile heights); walkable tiles get small props at corners as today, density about 1/4 of tiles but vary prop type, rotation (deterministic from x,y) and scale +-20%. Remember units are now smaller (about 0.65 scale) so props may be a bit bigger than before. Keep DEFS fallback for other zones working (fortress/throne get the same group treatment in the next task, for now they must not crash). buildDecor(grid, zoneId) signature and group.userData.disposables stay.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201d-decor-a verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
