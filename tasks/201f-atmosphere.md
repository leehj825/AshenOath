milestone: M21
check: node tools/accept5.mjs atmoScale && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Scale and enrich the atmosphere for bigger maps. Edit src/core/atmosphere.js (83 lines) and the single call in src/core/battleView.js line 64 (read lines 55-70 only).
- createAtmosphere(scene, zoneIndex, size = {w: 12, h: 12}): embers and particles must be spread over the whole map area x 0..w-1, z 0..h-1 (tile size CONFIG.TILE=1, tile (x,y) is at world (x, z=y)), not around the origin. Replace the hard coded BOUND with values derived from size. Keep embers count proportional to the area (140 at 12x12).
- Add a second Points layer of slow, grey, large (size about 0.25), low opacity drifting ash flakes falling from above (y decreasing and wrapping), a light sideways drift. update(dt, torchLevel) animates both; dispose() removes and disposes both layers and all materials/geometries.
- Evening mood: nudge the zone palette slightly warmer (keep the colours distinguishable per zone), and make the directional light of the scene a bit lower/warmer only if that can be done inside atmosphere.js via scene.traverse on DirectionalLight (do not edit scene.js).
- battleView.js: pass { w: state.grid.w, h: state.grid.h } as the third argument.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201f-atmosphere verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
