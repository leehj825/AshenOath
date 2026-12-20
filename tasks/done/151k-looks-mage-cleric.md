milestone: M15
check: node tools/check_rig.mjs looks mage cleric && node tools/check_units.mjs mage cleric
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Create `src/entities/rig/looksCaster.js` exporting `CASTER_LOOKS` and register it in `src/entities/rig/looks.js` with Object.assign. Edit no other files.
Follow the format of `src/entities/rig/looksWarrior.js` (read it first): `{ idle, attack, colours, dims?, gear(j, D, C) }`, equipment attached to joints (j.head, j.torso, j.shL, j.wrR, j.hips ...). +z is forward, +x is the character's left, hands are at j.wrL / j.wrR with the hand near y=-0.06.
Each character must be recognisable by silhouette and use at least 5 colours. Under 120 lines.

- mage: idle 'idleStaff', attack 'cast'. Purple robe (wide skirt cone hung from j.hips covering the thighs), tall pointed hat with a gold band and brim, long wooden staff in j.wrR with a glowing blue gem (PAL.gem).
- cleric: idle 'idleStaff', attack 'cast'. White and cream robe with skirt, gold shoulder stole, small gold circlet, blond/white hair, mace or sun-topped staff in j.wrR, a red book on j.hips.
