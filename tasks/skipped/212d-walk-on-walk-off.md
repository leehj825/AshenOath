milestone: M32
check: npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need with offset/limit; do not read entire large files. NEVER read src/data/clips.js. Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies; characters are built from code (src/entities/rig/figure.js buildFigure, src/entities/partyLook.js lookForMember), never image sprites. Keep exported names and data shapes unchanged. Work in small steps and finish within 20 minutes.

Problem: some speakers in stage dialogue are not fighting in that battle (e.g. a hero who has not joined the battle party, an NPC, a refugee). Let them appear ON the map and leave on foot.
1) In src/ui/sceneTalk.js add optional hooks { spawnActor(charId, fromTile, toTile) -> {group, dispose}, } so a speaker with no battle mesh gets a temporary figure (buildFigure + lookForMember / CHARACTERS appearance) added to the same scene parent as battle units. Implement spawnActor in src/main.js.
2) Behaviour: when such a speaker first appears in the lines, the actor walks in from the nearest map edge to a tile beside a player unit (walk cycle via existing rig animation helpers, find with Grep in src/entities/rig), faces the other speaker and talks; after their LAST line they turn and walk off toward the edge, then fade/remove. Skip button removes all actors immediately. Actors never occupy battle state; they are visual only and removed before the player's first input.
3) Speakers who ARE battle units never walk in/out; they just face each other and gesture.
4) Fallback silently to just text if anything fails.
Check with: node tools/check_units.mjs && node tools/smoke_battle.mjs && npx vitest run
If done, append "212d done" to AUDIT_LOG.md (NEVER DEV_STATUS.md).
