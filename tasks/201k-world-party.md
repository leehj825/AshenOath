milestone: M21
check: node tools/accept5.mjs worldWalk && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Show a small travelling party on the world map. Edit ONLY src/map/worldMap.js (200 lines, read lines 78-200).
- In build(): add a THREE.Group named 'worldParty' with 3-4 small jointed figures built with buildFigure from src/entities/rig/figure.js and LOOKS from src/entities/rig/looks.js (look ids warrior, archer, mage, cleric; check exports with grep 'export' first), each figure scaled so it is about 0.7 world units tall, lined up in a loose row, hip-wiggle optional. Place the group at the position of the most recently cleared node (use the campaign's cleared list, nodeId helper is imported) or the first node when nothing is cleared; keep all figure geometry/materials in disposables.
- Expose walkTo(zoneIndex, nodeIndex, onDone): moves the party group along a straight line (with a small hop, y bob) from its current position to the node position at about 3 world units per second; update(dt) advances the animation, calls onDone() once on arrival; figures animate a walk cycle if the rig has a clip/pose API that is easy to use (otherwise just bob the legs/torso). Calling walkTo again while walking restarts from the current position. hide()/dispose() clean up.
- Return walkTo from createWorldMap alongside show/hide/pick/update/dispose. buildFigure needs no DOM; keep the label canvas code unchanged.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201k-world-party verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
