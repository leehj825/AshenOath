milestone: M32
check: npx vitest run
Do NOT write new tests; existing tests must pass. NEVER read src/data/clips.js. Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies. Keep exported names and data shapes unchanged. Touch ONLY the files named below and finish within 10 minutes. Do NOT read whole files: use Read with offset/limit on the exact line ranges given (Grep first to confirm line numbers, they may drift by a few lines). Do not explore other files. If node tools/smoke_battle.mjs is run and prints "smoke ok" but a "full playthrough FAIL", ignore it and finish.

File: src/main.js ONLY. Read only the talk() helper you find with Grep "function talk" (about 15 lines). Facts: scene.getTarget() returns a live Vector3-like {x,y,z} (copy x and z immediately, it is mutated); camCtl.focusOn(tileX, tileY, duration) eases the camera to a tile; CONFIG.TILE is the tile size (CONFIG is already imported in main.js, Grep to confirm).

Goal: the camera glides back after a scene talk.
1) In talk() build hooks with begin and restore: begin: () => { const t = scene.getTarget(); saved = { x: t.x, z: t.z }; } and restore: () => { if (saved) camCtl.focusOn(saved.x / CONFIG.TILE, saved.z / CONFIG.TILE, 0.5); }. Declare let saved = null inside talk() so each talk has its own.
2) Pass them next to findMesh and focus in the showSceneTalk call. Keep the showDialogue fallback.
Check with: npx vitest run && npm run build
When done, append "212c2c done" to AUDIT_LOG.md (NEVER DEV_STATUS.md).
