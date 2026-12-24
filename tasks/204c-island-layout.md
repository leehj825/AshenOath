milestone: M24
check: node tools/accept5.mjs worldIslandH && node tools/accept5.mjs worldIsland && node tools/accept5.mjs worldCoast && node tools/accept5.mjs worldNodeFlat && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 2/6: make the island ground follow the new 2D node layout (src/map/worldLayout.js already exists: nodePosition(zi,ni), zoneCenter(zi), NODE_FLAT_R).
Edit src/map/worldIsland.js (read it fully, it is ~135 lines) and src/map/worldMap.js (small edit):
1. Replace the old column logic (ZONE_X0 / ZONE_DX / nearestCol / COL, "flat node column") in islandHeight with a distance-to-nearest-NODE rule: let d = distance in the xz plane to the nearest of the 15 node positions (import nodePosition from ./worldLayout.js). If d <= NODE_FLAT_R the height is exactly 0. Beyond that the existing terrain shape is multiplied by smoothstep(0, FALL, d - NODE_FLAT_R) (FALL stays 1.5) so there is no step bigger than 0.3 between neighbours. Keep inLand() as is, keep the -0.2..0.7 clamp and the 0.1 rounding, keep the export names (islandHeight, ISLAND_BOUNDS, buildWorldIsland).
2. Replace the zone colour rule zi(x) (5 vertical colour bands by x) with the nearest ZONE CENTER (zoneCenter(i), distance in xz) so each zone gets its colour around its own cluster. Keep the beach/back-ridge tinting and remove the unused ZONE_X0/ZONE_DX constants.
3. In src/map/worldMap.js build(), delete the old flat base slab (the Mesh with BoxGeometry(24, 0.12, 9) at y -0.2: the base const, base.position.set, group.add(base), disposables.push(base)). Grep for 'BoxGeometry(24' to find it; do not read the whole file.
Do not touch any other file.
If nothing needs fixing, make ONE tiny harmless edit: append the line "204c-island-layout verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md).
