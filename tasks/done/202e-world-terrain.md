milestone: M22
check: node tools/accept5.mjs worldTerrain && node tools/accept5.mjs worldWalk && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

The world map is just a dark slab with boxes. Make a real diorama landscape. Part 1/4: terrain. Create NEW file src/map/worldTerrain.js exporting buildWorldTerrain(disposables) -> THREE.Group named 'worldTerrain'. Use only BoxGeometry/CylinderGeometry/ConeGeometry with flatShading MeshStandardMaterial (push every mesh into the disposables array, same style as worldMap.js clearAll which disposes obj.geometry and obj.material).
- For each of the 5 zones (ZONES from ../entities/zones.js, zone x center = -9.6 + zi*4.8, z span -4..4) build a sub-group named 'terrain-<zi>' made of at least 10 stepped box ground chunks of varied heights (0.1-0.6), each ~1.4-2.2 wide, with the zone's ground color: ashfield grey-brown 0x6b5f55, thornwood dark green 0x3f5a35, crypt blue-grey 0x4a5560, fortress rust 0x7a4a3a, throne black-violet 0x3a2f45. Leave a flat strip along the node column (x within +-0.9 of zone x) so nodes sit on level ground at y=0.
- Floating-island underside named 'worldSkirt': 4 stacked tapered slabs below the world (like mapSkirt in src/map/mapRenderer.js lines 195-211), world spans x -12..12, z -4.5..4.5.
- Do not touch worldMap.js in this task.
Then Part 2 of this task: edit ONLY src/map/worldMap.js lines 128-140: replace the dark base slab with buildWorldTerrain(disposables) added to the group (import it at the top), keep a thin dark base under it at y=-0.2.

If nothing needs fixing, make ONE tiny harmless edit: append the line "202e-world-terrain verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
