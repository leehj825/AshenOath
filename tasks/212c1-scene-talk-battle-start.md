milestone: M32
check: npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need with offset/limit; do not read entire large files. NEVER read src/data/clips.js. Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies; characters are built from code (src/entities/rig/figure.js buildFigure, src/entities/partyLook.js lookForMember), never image sprites. Keep exported names and data shapes unchanged. Work in small steps, touch at most 2 files, and finish within 15 minutes. If node tools/smoke_battle.mjs reports only "full playthrough FAIL" with a balance problem (battle not finished after 40 turns) and "smoke ok" is printed, that is a known unrelated balance flake: do NOT touch balance or data files, just finish.

Problem: src/ui/sceneTalk.js (showSceneTalk, written in 211e) is never called, so stage dialogue still shows the old big box.
1) In src/main.js startBattle (read only lines ~150-230), replace showDialogue(lines, ...) for zone intro, preBattle and bossIntro with showSceneTalk(lines, onDone, { findMesh, focus }).
2) findMesh(idOrName) returns the THREE mesh group of the player unit whose charId or name matches, else the enemy by name, else null. Find how battle meshes are stored with Grep in src/entities/unitMesh.js (do not read whole files). focus uses camCtl.ensureVisible.
3) Fallback: if no meshes or it throws, call showDialogue as today. Post-battle lines, endings and defeat stay on showDialogue. Battle input stays blocked during lines exactly as today.
Check with: npx vitest run && npm run build
When done, append "212c1 done" to AUDIT_LOG.md (NEVER DEV_STATUS.md).
