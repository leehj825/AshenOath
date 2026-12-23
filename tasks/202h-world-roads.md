milestone: M22
check: node tools/accept5.mjs worldRoads && node tools/accept5.mjs worldWalk && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

World map part 4/4: roads, mountains, sky. Edit ONLY src/map/worldMap.js (read lines 65-75 for makeConnector and 128-200 for build).
- Replace makeConnector's thin box with a winding dirt road: build it from small flat boxes (0.35 wide, 0.05 high, ~0.5 long) laid along the line with slight sideways wobble (deterministic, sin based) plus small edge stones; group named 'road'. Keep the zone-to-zone connectors. Collect all roads under a group named 'worldRoads' (>= 40 meshes total).
- Add a group 'worldMountains': a ring of >= 10 mountains (stacked cones/boxes, with a white cap cone on tall ones) along the back edge z=-5.5..-7 and left/right edges x=+-13.5, heights 1.5-3.5, grey-blue colors.
- Add a river 'worldRiver': a translucent blue flat strip of boxes that crosses between zone 1 and zone 2 (x ~ 0..0.5) with 2 small plank bridge boxes, avoiding the node column.
- Scene feel: set scene.fog only if not already set is NOT needed; skip fog. Make sure everything is pushed into disposables so dispose() cleans up.

If nothing needs fixing, make ONE tiny harmless edit: append the line "202h-world-roads verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
