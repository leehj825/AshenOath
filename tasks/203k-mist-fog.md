milestone: M23
check: node tools/accept5.mjs worldMist && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 11/12: atmosphere. Edit ONLY src/map/worldMap.js (and the sea/mist group in src/map/worldIsland.js if needed). Add a group 'worldMist' of >= 8 large flat translucent white-blue boxes (opacity 0.25, transparent, depthWrite false, 2-4 wide, 0.04 high) hovering at y=-0.25 around the island coast (outside the land, deterministic positions) that drift slowly in update(dt) (x += sin(time*0.2+i)*0.002). In show(): remember the previous scene.fog and set scene.fog = new THREE.Fog(0x9fb4c8, 20, 48); in hide(): restore the remembered fog value (null if there was none). dispose() must also restore it. Do not touch scene.background. Make sure the battle scene is not left with fog after hide().

If nothing needs fixing, make ONE tiny harmless edit: append the line "203k-mist-fog verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
