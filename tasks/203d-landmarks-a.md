milestone: M23
check: node tools/accept5.mjs worldLandA && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 4/12: big landmarks, ashfield camp and thornwood giant tree. Create NEW file src/map/worldLandmarks.js exporting buildWorldLandmarks(disposables) -> Group 'worldLandmarks'. Import islandHeight from ./worldIsland.js and use it for the base y of every landmark. Helper: a small box(w,h,d,color,x,y,z) that adds a flatShading MeshStandardMaterial mesh to a group and pushes it into disposables. Each landmark is a sub-group named 'landmark-<zone id>' with >= 25 meshes, footprint <= 2 x 2, height <= 2.6, placed at x = zoneX + 1.6, z = -1.6 (zoneX = -9.6 + zi*4.8) so it never sits on the node column. In this task build only:
- 'landmark-ashfield': a palisade camp: 12+ sharpened wooden stakes (box + small cone tip) in a ring, two canvas tents (two tilted boxes forming a roof, tan 0xb39b6a), a cold fire pit (dark ring + grey ash box), a tall banner pole with a ragged dark-red banner.
- 'landmark-thornwood': one giant voxel tree: trunk of stacked boxes 0.5 wide, 1.6 high, root boxes at the base, canopy of 10+ overlapping dark-green cubes of different sizes (0x2f5a2c / 0x3f7a35) reaching about 2.6 high, a few red thorn boxes.
Return the group with only those two landmarks for now (the other zones are added by later tasks, leave a comment). Then edit ONLY src/map/worldMap.js: import and add buildWorldLandmarks(disposables) to the group right after buildWorldProps.

If nothing needs fixing, make ONE tiny harmless edit: append the line "203d-landmarks-a verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
