milestone: M23
check: node tools/accept5.mjs worldLava && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 7/12: lava river and stairs. Create NEW file src/map/worldFeatures.js exporting buildWorldFeatures(disposables) -> Group 'worldFeatures' (import islandHeight from ./worldIsland.js). Contents:
- 'worldLava': a lava river of >= 12 flat emissive boxes (colour 0xff5a14, emissive 0xff3a00, emissiveIntensity 0.9) winding in the fortress zone (zone 3, zoneX = 4.8) from the back edge z=-6 to about z=-1 at x between zoneX-2.2 and zoneX-1.4 (stay out of |x - zoneX| < 1.2, the node column), with dark rock edge boxes along both banks, sitting 0.02 above the island height. Add a second shorter lava crack strip in the throne zone (zone 4).
- 'worldStairs': >= 8 boxes forming two short stone staircases (4 steps each, 0.15 rise) climbing onto the back ridge near x = -4.8 and x = 7.2, z = -4.5..-3.2, step tops following islandHeight so they do not float.
Then edit ONLY src/map/worldMap.js: import and add buildWorldFeatures(disposables) to the group after buildWorldLandmarks.

If nothing needs fixing, make ONE tiny harmless edit: append the line "203g-lava-stairs verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
