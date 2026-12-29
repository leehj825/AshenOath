milestone: M32
check: npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need with offset/limit; do not read entire large files. NEVER read src/data/clips.js. Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies; characters are built from code (src/entities/rig/figure.js buildFigure, src/entities/partyLook.js lookForMember), never image sprites. Keep exported names and data shapes unchanged. Work in small steps and finish within 20 minutes.

Problem: src/ui/sceneTalk.js (showSceneTalk) was written in 211e but is never called, so stage dialogue still shows the old big box. Wire it so the heroes standing on the battle map act out the lines.
1) src/main.js: in startBattle (lines ~150-230; read only that range) and playPartyEvents (lines ~175-195), replace showDialogue(lines, ...) for zone intro, preBattle, bossIntro, curse and party events with showSceneTalk(lines, onDone, { findMesh, focus }). findMesh(idOrName) must return the unit's THREE mesh group for the player unit whose charId (or name) matches, else enemy by name; find how battle meshes are stored with Grep in src/entities/unitMesh.js and src/combat (do not read whole files). focus uses camCtl.ensureVisible.
2) Keep fallback: if there are no meshes or it throws, use showDialogue. Post-battle lines, endings and defeat may stay on showDialogue.
3) In sceneTalk.js make the camera smoothly pan/zoom in to the speaker (not a hard snap), keep the speech bubble small at the bottom, never covering units, and restore the previous framing when the talk ends. Narration lines have no speaker: keep camera where it is.
4) Battle input stays blocked during lines exactly as today.
Check with: node tools/check_units.mjs && node tools/smoke_battle.mjs && npx vitest run
If done, append "212c done" to AUDIT_LOG.md (NEVER DEV_STATUS.md).
