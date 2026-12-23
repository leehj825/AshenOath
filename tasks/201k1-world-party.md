milestone: M21
check: node tools/accept5.mjs worldParty && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 1 of 2: show a small travelling party on the world map. Edit ONLY src/map/worldMap.js (200 lines, read lines 78-200).
- In build(): add a THREE.Group named 'worldParty' with 3-4 small jointed figures built with buildFigure from src/entities/rig/figure.js and LOOKS from src/entities/rig/looks.js (look ids warrior, archer, mage, cleric; check exports with grep 'export' first), each scaled to about 0.7 world units tall, in a loose row. Place the group at the position of the most recently cleared node (campaign cleared list, nodeId helper is imported) or the first node when nothing is cleared. Keep figure geometry/materials in disposables; hide()/dispose() clean up. buildFigure needs no DOM; keep the label canvas code unchanged. Do not add walkTo yet.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201k1-world-party verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
