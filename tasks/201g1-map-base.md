milestone: M21
check: node -e "const s=require('fs').readFileSync('src/map/mapRenderer.js','utf8');for(const k of ['mapBase','mapSkirt']){if(!s.includes(k))throw new Error('missing '+k)}" && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 1 of 2: make the battle map a floating diorama. Edit ONLY src/map/mapRenderer.js (137 lines, read all). userData tileX/tileY on every tile mesh and tileTopY() must stay exactly as they are.
- mapBase: a dark slab mesh (name 'mapBase') under the whole map, extending about 0.6 beyond each edge, about 1.2 thick, dark stone colour.
- mapSkirt: a stepped rock skirt under the base (name 'mapSkirt'): 2-3 stacked, shrinking boxes in darker tones, cliff-edge look.
- Everything created goes in group.userData.disposables; share geometries (geoCache).

If nothing needs fixing, make ONE tiny harmless edit: append the line "201g1-map-base verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
