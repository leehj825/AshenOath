milestone: M22
check: node tools/accept5.mjs worldProps && node tools/accept5.mjs worldWalk && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

World map part 2/4: scenery. Create NEW file src/map/worldProps.js exporting buildWorldProps(disposables) -> THREE.Group named 'worldProps'. Each of the 5 zones gets a sub-group named 'props-<zone id>' (ashfield, thornwood, crypt, fortress, throne) with at least 25 meshes in total, made from several box/cone/cylinder pieces per prop (like src/map/decor.js style; read only its first 60 lines for the helper pattern). Place props away from the node column (|x - zoneX| >= 1.2), zone x = -9.6 + zi*4.8, z in -4..4:
- ashfield: dead trees (trunk + 2 branch boxes), ash mounds, grey boulders, broken cart.
- thornwood: tall dark pines (stacked cones), thorn bushes with red tip boxes, mushrooms.
- crypt: tombstones (box + rounded top box), crooked iron fences, a sunken pool (blue translucent flat box), ruined arch.
- fortress: crenellated wall segments, two small watchtowers, braziers with orange flame boxes, spikes.
- throne: black spires (tall cones), lava crack strips (emissive orange flat boxes), a skull pile, broken throne silhouette.
Use a seeded deterministic pseudo-random (small local mulberry function) so layout is stable. Then edit ONLY src/map/worldMap.js (grep for 'buildWorldTerrain' to find the spot) to add buildWorldProps(disposables) to the group right after the terrain.

If nothing needs fixing, make ONE tiny harmless edit: append the line "202f-world-props verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
