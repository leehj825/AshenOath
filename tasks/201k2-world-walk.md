milestone: M21
check: node tools/accept5.mjs worldWalk && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 2 of 2. Edit ONLY src/map/worldMap.js (worldParty group already exists from the previous task; read lines 78-260 as needed).
- Expose walkTo(zoneIndex, nodeIndex, onDone): moves the party group in a straight line (with a small hop, y bob) from its current position to the node position at about 3 world units per second; update(dt) advances it and calls onDone() once on arrival; animate a walk cycle if the rig has an easy pose API, otherwise bob legs/torso. Calling walkTo again while walking restarts from the current position.
- Return walkTo from createWorldMap alongside show/hide/pick/update/dispose.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201k2-world-walk verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
