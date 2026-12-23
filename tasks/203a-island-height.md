milestone: M23
check: node tools/accept5.mjs worldIslandH && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

World map as ONE connected voxel island (reference: shots/1798050695002.jpg, a single island with coast, cliffs, sea). Part 1/12: height function only. Create NEW file src/map/worldIsland.js exporting islandHeight(x, z) -> number (top surface y) or null for sea. Pure, deterministic, sin-based (no random, no THREE needed for this function, but the file will import three later).
- Island outline: superellipse-like blob centred about x=0, z=-1.25, roughly half-width 15 and half-depth 6.5, with a coast wobble from 2 sines so it is not a perfect oval. Land must cover x -12.5..12.5, z -4.5..4.5 completely (all 5 zones, zone x = -9.6 + zi*4.8, nodes at z -2.4/0/2.4), the back strip z=-6.5 for |x|<=12 and the side strips x=+-13.5 for z -4..2 (mountains stand there).
- Height: exactly 0 where |x - zoneX| <= 1.0 for any zone (flat node column) and exactly 0 at every node position. Elsewhere quantized to 0.1 steps, range about -0.2 (beach near the coast) to 0.7 (back ridge z < -4.5 and a few hills). Neighbouring samples 0.5 apart must differ by at most 0.3.
- Also export ISLAND_BOUNDS = { minX: -15, maxX: 15, minZ: -8, maxZ: 5.5 }.
Edit only this new file. Verify with: node tools/accept5.mjs worldIslandH

If nothing needs fixing, make ONE tiny harmless edit: append the line "203a-island-height verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
