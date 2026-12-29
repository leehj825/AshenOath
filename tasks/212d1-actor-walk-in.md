milestone: M32
check: npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need with offset/limit; do not read entire large files. NEVER read src/data/clips.js. Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies; characters are built from code (src/entities/rig/figure.js buildFigure, src/entities/partyLook.js lookForMember), never image sprites. Keep exported names and data shapes unchanged. Work in small steps, touch at most 2 files, and finish within 15 minutes. If node tools/smoke_battle.mjs reports only "full playthrough FAIL" with a balance problem (battle not finished after 40 turns) and "smoke ok" is printed, that is a known unrelated balance flake: do NOT touch balance or data files, just finish.

Problem: some speakers in stage dialogue are not fighting in that battle (a hero not in the battle party, an NPC, a refugee). Let them appear ON the map.
1) In src/ui/sceneTalk.js add an optional hook spawnActor(charId, fromTile, toTile) -> { group, dispose } used when a speaker has no battle mesh. Implement spawnActor in src/main.js: a temporary figure (buildFigure + lookForMember / CHARACTERS appearance) added to the same scene parent as battle units. Actors are visual only and never touch battle state.
2) When such a speaker first appears in the lines, the actor walks in from the nearest map edge to a tile beside a player unit (use the existing rig walk animation; Grep src/entities/rig), then faces the other speaker and talks.
3) Speakers who ARE battle units never walk; they just face each other.
4) Fallback silently to text only if anything fails.
Check with: npx vitest run && npm run build
When done, append "212d1 done" to AUDIT_LOG.md (NEVER DEV_STATUS.md).
