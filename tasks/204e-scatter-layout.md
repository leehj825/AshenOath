milestone: M24
check: node tools/accept5.mjs worldUseScatter && node tools/accept5.mjs worldProps && node tools/accept5.mjs worldTrees && node tools/accept5.mjs worldTerrain && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 4/6: props and trees must follow the new 2D layout (src/map/worldLayout.js exports zoneCenter(zi), nodePosition(zi,ni), landmarkPosition(zi)). Edit ONLY these three files:
1. src/map/worldProps.js (82 lines): placeZone() scatters each zone's props around zx = -9.6 + zi*4.8 (line ~37). Scatter around zoneCenter(zi) instead (same radius style, keep >= 25 meshes per zone and the names props-<zone id>). Skip any candidate position closer than 1.2 (xz) to any node of ANY zone (nodePosition) or closer than 1.0 to any landmarkPosition; keep drawing new random candidates until the count is met (bounded loop, e.g. max 400 tries) so the deterministic PRNG still gives the same count.
2. src/map/worldTrees.js (107 lines): replace ZONE_X0 / ZONE_DX / zoneX() / ziOf() with nearest-zone-center logic via zoneCenter. Replace the 'node column' skip (Math.abs(x - zx) < 1.2) with: skip when within 1.4 (xz) of any node; replace the landmark skip with: skip when within 1.4 of any landmarkPosition. Keep DENSITY per zone, the back ridge, and >= 120 instances.
3. src/map/worldTerrain.js (71 lines, legacy slabs, may be unused): only replace the -9.6 + zi*4.8 line with zoneCenter(zi)[0] (and z accordingly if it uses a z) so no '9.6' constant remains; behaviour is otherwise unchanged.
Do not touch any other file.
If nothing needs fixing, make ONE tiny harmless edit: append the line "204e-scatter-layout verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md).
