milestone: M32
check: npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need with offset/limit; do not read entire large files. NEVER read src/data/clips.js. Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies; characters are built from code (src/entities/rig/figure.js buildFigure, src/entities/partyLook.js lookForMember), never image sprites. Keep exported names and data shapes unchanged. Work in small steps, touch at most 2 files, and finish within 15 minutes. If node tools/smoke_battle.mjs reports only "full playthrough FAIL" with a balance problem (battle not finished after 40 turns) and "smoke ok" is printed, that is a known unrelated balance flake: do NOT touch balance or data files, just finish.

Problem: after 212d1 actors walk in. Make them leave.
1) In src/ui/sceneTalk.js, after an actors LAST line they turn and walk off toward the nearest map edge, then fade out and dispose. The talk finishes (onDone) only after they are gone, or after at most 3 seconds.
2) The Skip button removes all actors immediately. All actors must be removed before the players first input.
3) Fallback silently to immediate removal if anything fails.
Check with: npx vitest run && npm run build
When done, append "212d2 done" to AUDIT_LOG.md (NEVER DEV_STATUS.md).
