milestone: M23
check: node tools/accept5.mjs worldLandB && node tools/accept5.mjs worldLandA && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 5/12: landmarks crypt and fortress. Edit ONLY src/map/worldLandmarks.js (read it fully; it is short). Add to buildWorldLandmarks, same helper and rules as the existing landmarks (>= 25 meshes each, footprint <= 2 x 2, base y from islandHeight, at x = zoneX + 1.6, z = -1.6):
- 'landmark-crypt': a sunken shrine: stepped stone base (3 stacked boxes), two pillars with capitals, a broken arch (one full half, one half crumbled with fallen blocks), a glowing blue-green crystal (emissive 0x44ffcc box) in the middle, 3+ tombstones, a few moss boxes.
- 'landmark-fortress': an ember castle: a curtain wall with crenellations (alternating raised boxes), two round-ish corner towers (stacked cylinders with cone roofs, dark red-brown 0x7a4a3a / 0x5a3328), a gate (dark box between two jambs) and a lit window row (emissive orange 0xffa040 small boxes), a flag on the tallest tower. Height up to 2.6.

If nothing needs fixing, make ONE tiny harmless edit: append the line "203e-landmarks-b verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
