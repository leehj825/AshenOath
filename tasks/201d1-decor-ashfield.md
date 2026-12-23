milestone: M21
check: node --import ./tools/pngstub.mjs tools/accept5.mjs decorPropsA1 && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Make map props taller and more varied for zone ashfield ONLY (part 1 of 3). Edit ONLY src/map/decor.js (read all of it, about 114 lines).
This is the FIRST of 3 decor tasks, so first add the shared helper(s) (a small function that builds a Group of parts from shared geometries/materials and registers everything in disposables) and keep the old single-mesh DEFS for zones not yet converted (they must not crash). Props for ashfield become THREE.Group objects built from at least 3 meshes (BoxGeometry/ConeGeometry/CylinderGeometry, flatShading), reusing shared geometries/materials so dispose works. Examples: dead tree (trunk box + two angled branch boxes), broken banner pole with torn cloth box, ash mound (stacked flattened boxes), rubble.
Blocked tiles get the tall prop (about 1.0-1.4 tile heights); walkable tiles get small props at corners, density about 1/4 of tiles, varying prop type, rotation (deterministic from x,y) and scale +-20%. Units are now about 0.65 scale so props may be a bit bigger than before. buildDecor(grid, zoneId) signature and group.userData.disposables stay.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201d1-decor-ashfield verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
