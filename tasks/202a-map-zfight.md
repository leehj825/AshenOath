milestone: M22
check: node tools/accept5.mjs mapNoZFight && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Bug: when the camera moves/rotates, parts of the battle map flicker and break (z-fighting from coplanar faces). Edit ONLY src/map/mapRenderer.js, lines 102-172 (read only those).
- Raised-tile trim (trimGeo, rimThick, trim.position at ~line 160): its top face is exactly at the tile top, coplanar with the tile top. Lower the trim so its top is 0.015 BELOW the tile top: position y = top - rimThick/2 - 0.015, and keep width T*1.0.
- Water plate (waterPlateGeo ~line 110 and plate.position ~line 168): it is currently hidden inside the tile with side faces coplanar with the tile. Make it sit ABOVE the tile top: BoxGeometry(T*0.9, 0.02, T*0.9), position y = top + 0.012, keep translucent material but add depthWrite:false.
- Tile boxes use T*0.98 wide; leave them.
- Export a const MAP_EPS = 0.015 from this file and use it for the trim offset.

If nothing needs fixing, make ONE tiny harmless edit: append the line "202a-map-zfight verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
