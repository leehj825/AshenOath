milestone: M15
check: node tools/check_rig.mjs looks necromancer ash_priest && node tools/check_units.mjs necromancer ash_priest
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Create `src/entities/rig/looksPriest.js` exporting `PRIEST_LOOKS` and register it in `src/entities/rig/looks.js` with Object.assign. Edit no other files.
Follow the format of `src/entities/rig/looksWarrior.js` (read it first): `{ idle, attack, colours, dims?, gear(j, D, C) }`, equipment attached to joints (j.head, j.torso, j.shL, j.wrR, j.hips ...). +z is forward, +x is the character's left, hands are at j.wrL / j.wrR with the hand near y=-0.06.
Each character must be recognisable by silhouette and use at least 5 colours. Under 120 lines.

- necromancer: idle 'idleStaff', attack 'cast'. Black-blue robe with skirt, deep hood, pale face, green glowing eyes, scythe-like staff with a skull.
- ash_priest: idle 'idleStaff', attack 'cast'. Pale lavender robe, tall mitre, ash-grey mask, censer on a chain in j.wrR, ring-topped staff.
