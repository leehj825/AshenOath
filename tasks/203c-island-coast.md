milestone: M23
check: node tools/accept5.mjs worldCoast && node tools/accept5.mjs worldIsland && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 3/12: sea and coast. In src/map/worldIsland.js add and export buildWorldCoast(disposables) -> Group 'worldCoastGroup' containing: (a) 'worldSea' a large translucent blue (0x3a6f9e, opacity 0.85, transparent) flat box about 44 x 0.1 x 30 centred at y=-0.45 (depthWrite false, renderOrder -1); (b) 'worldFoam' >= 30 small white flat boxes (0.3-0.5 wide, 0.05 high, slightly different sizes) at y=-0.4 placed on sea cells that touch a land cell (use islandHeight on a 0.5 grid, neighbour test); (c) 'worldRocks' >= 6 small rock islets in the sea 1.5-3 units off the coast (stacked grey boxes/cones, deterministic positions, only where islandHeight is null for the footprint); (d) 'worldSkirt' a tapered stack of 4 dark slabs under the island (like src/map/mapRenderer.js mapSkirt, lines ~195-211): widths scaled 0.9/0.7/0.5/0.3 of the island bounds, below y=-0.9, so the island looks like it floats. Push every mesh into disposables.
Then edit ONLY src/map/worldMap.js: add buildWorldCoast(disposables) to the group right after buildWorldIsland (import it).

If nothing needs fixing, make ONE tiny harmless edit: append the line "203c-island-coast verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
