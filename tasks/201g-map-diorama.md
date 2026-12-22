milestone: M21
check: node -e "const s=require('fs').readFileSync('src/map/mapRenderer.js','utf8');for(const k of ['mapBase','mapSkirt','tileTrim']){if(!s.includes(k))throw new Error('missing '+k)}" && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Make the battle map look like a floating diorama instead of flat cubes. Edit ONLY src/map/mapRenderer.js (137 lines, read all). userData tileX/tileY on every tile mesh and tileTopY() must stay exactly as they are (picking and unit placement depend on them).
- mapBase: add a dark slab mesh (name 'mapBase') under the whole map, extending about 0.6 beyond each edge, about 1.2 thick, dark stone colour, so the map looks like a plate floating in fog.
- mapSkirt: add a sloping/stepped rock skirt under the base (name 'mapSkirt'): 2-3 stacked, shrinking boxes in darker tones, giving a cliff edge look.
- tileTrim: for tiles with height h>=1 and for wall tiles add a thin darker box rim (name 'tileTrim' on the first one) on the top edge, and add 3 more brightness variants to VARIANTS (6 total, small hue shifts too) so repetition is less visible. Water tiles get a very slightly lower top surface look (a thin translucent top plate) but tile heights used for gameplay must not change.
- Keep geometry sharing (geoCache) so 20x20 (400 tiles) stays cheap; everything created goes in group.userData.disposables.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201g-map-diorama verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
