milestone: M15
check: node tools/check_rig.mjs looks rogue && node tools/check_units.mjs rogue
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Create `src/entities/rig/looksRogue.js` exporting `ROGUE_LOOKS` and register it in `src/entities/rig/looks.js` with Object.assign. Edit no other files.
Follow the format of `src/entities/rig/looksWarrior.js` (read it first): `{ idle, attack, colours, dims?, gear(j, D, C) }`, equipment attached to joints (j.head, j.torso, j.shL, j.wrR, j.hips ...). +z is forward, +x is the character's left, hands are at j.wrL / j.wrR with the hand near y=-0.06.
Each character must be recognisable by silhouette and use at least 5 colours. Under 120 lines.

- rogue: idle 'idle', attack 'stab'. Dark slate outfit, deep hood, red scarf over the mouth, leather belt with pouches, a dagger in each hand (j.wrL and j.wrR), short cape.
