milestone: M21
check: node -e "const s=require('fs').readFileSync('src/map/mapRenderer.js','utf8');for(const k of ['mapBase','mapSkirt','tileTrim']){if(!s.includes(k))throw new Error('missing '+k)}" && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 2 of 2. Edit ONLY src/map/mapRenderer.js (mapBase/mapSkirt already exist; keep them). userData tileX/tileY and tileTopY() stay exactly as they are.
- tileTrim: for tiles with height h>=1 and for wall tiles add a thin darker box rim (name 'tileTrim' on the first one) on the top edge.
- Add 3 more brightness variants to VARIANTS (6 total, small hue shifts too) so repetition is less visible.
- Water tiles get a very slightly lower top look (a thin translucent top plate); gameplay tile heights must not change.
- Keep geometry sharing (geoCache) so 20x20 (400 tiles) stays cheap; everything created goes in group.userData.disposables.

If nothing needs fixing, make ONE tiny harmless edit: append the line "201g2-map-trim verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
