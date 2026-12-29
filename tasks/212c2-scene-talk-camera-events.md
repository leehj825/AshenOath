milestone: M32
check: npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need with offset/limit; do not read entire large files. NEVER read src/data/clips.js. Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies; characters are built from code (src/entities/rig/figure.js buildFigure, src/entities/partyLook.js lookForMember), never image sprites. Keep exported names and data shapes unchanged. Work in small steps, touch at most 2 files, and finish within 15 minutes. If node tools/smoke_battle.mjs reports only "full playthrough FAIL" with a balance problem (battle not finished after 40 turns) and "smoke ok" is printed, that is a known unrelated balance flake: do NOT touch balance or data files, just finish.

Problem: after 212c1, scene talk works in startBattle only. Finish it.
1) In src/main.js playPartyEvents (lines ~175-195) and the curse dialogue, use showSceneTalk with the same findMesh/focus helpers as startBattle (reuse them, do not duplicate), keeping the showDialogue fallback.
2) In src/ui/sceneTalk.js make the camera smoothly pan/zoom to the speaker (eased, not a hard snap), keep the speech bubble small at the bottom without covering units, and restore the previous framing when the talk ends. Narration lines (no speaker) keep the camera where it is.
Check with: npx vitest run && npm run build
When done, append "212c2 done" to AUDIT_LOG.md (NEVER DEV_STATUS.md).
