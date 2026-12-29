milestone: M32
check: npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need with offset/limit; do not read entire large files. NEVER read src/data/clips.js. Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies; characters are built from code (src/entities/rig/figure.js buildFigure, src/entities/partyLook.js lookForMember), never image sprites. Keep exported names and data shapes unchanged. Work in small steps and finish within 20 minutes.

Problem: during in-stage dialogue the dialogue box shows full-body hero figures standing in FRONT of the screen, overlapping the battle map behind. This looks wrong. Remove that overlay; the heroes ON the map will talk instead (tasks 212c/212d).
1) src/ui/dialogue.js: remove the buildStage/highlightStage front-of-screen figure strip (read only lines 80-125 and the call sites ~196 and ~216 using offset/limit). showDialogue must no longer insert any figure strip. Keep the small portrait inside the box if it exists, and keep showDialogue/showChoice exports and behaviour otherwise identical (the prologue choice screen and non-battle dialogue still use it).
2) Remove now-unused imports/helpers only if nothing else uses them (Grep first). Existing tests must pass; update nothing else.
Check with: npx vitest run
If done, append "212b done" to AUDIT_LOG.md (NEVER DEV_STATUS.md).
