milestone: M32
check: npx vitest run
Do NOT write new tests; existing tests must pass. NEVER read src/data/clips.js. Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies. Keep exported names and data shapes unchanged. Touch ONLY the files named below and finish within 10 minutes. Do NOT read whole files: use Read with offset/limit on the exact line ranges given (Grep first to confirm line numbers, they may drift by a few lines). Do not explore other files. If node tools/smoke_battle.mjs is run and prints "smoke ok" but a "full playthrough FAIL", ignore it and finish.

File: src/main.js ONLY. Read only lines 177-196 (playPartyEvents) and lines 224-242 (startBattle: findMesh and playIntroLines). Do not read the entire file.

Goal: party events (join/leave/grant dialogue) also use scene talk. The curse lines are already routed through playIntroLines, so do not change them.
1) Add a module-level helper right above playPartyEvents:
   function talk(lines, done) — if battle?.view?.meshes is missing or empty, call showDialogue(lines, done); otherwise try showSceneTalk(lines, done, { findMesh, focus: (x, y) => camCtl.ensureVisible(x, y) }) and in catch fall back to showDialogue(lines, done). findMesh must look up curState.units by charId or name and return battle.view.meshes.get(u.id) or null (same logic as the one inside startBattle; MOVE it to module level and delete the duplicate in startBattle).
2) In playPartyEvents replace the showDialogue(lines, cb) call with talk(lines, cb).
3) In startBattle make playIntroLines use talk(lines, () => {}) instead of its own try/catch.
Check with: npx vitest run && npm run build
When done, append "212c2a done" to AUDIT_LOG.md (NEVER DEV_STATUS.md).
