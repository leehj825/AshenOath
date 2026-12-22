milestone: M21
check: node -e "const s=require('fs').readFileSync('src/core/cameraControls.js','utf8');if(!s.includes('frameUnits'))throw new Error('no frameUnits');if(!require('fs').readFileSync('src/main.js','utf8').includes('frameUnits'))throw new Error('main not using frameUnits')" && npx vitest run tests/cameraControls.test.js && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Frame the party at battle start instead of fitting the whole (now bigger) map. Edit src/core/cameraControls.js and src/main.js (read main.js lines 165-185 only).
- cameraControls: add and return frameUnits(tiles, closeness = 0.55): tiles is an array of {x,y} tile coordinates; centre on their average, compute the fit zoom for the whole map as fitToMap does, and set the zoom to fitZoom*closeness (never below CONFIG.camera.minZoom) so the party looks small but readable and the player travels across the map. Keep fitToMap and the F key (fit whole map) working; 'home' stays fit as well.
- main.js: after camCtl.fitToMap(...) at battle start call camCtl.frameUnits(state.units player tiles) (find how units are listed in state, grep 'team' in src/core/state.js).

If nothing needs fixing, make ONE tiny harmless edit: append the line "201j-battle-frame verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md, the loop ignores it) so the task counts as changed.
