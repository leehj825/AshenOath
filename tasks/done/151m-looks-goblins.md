milestone: M15
check: node tools/check_rig.mjs looks goblin orc goblin_archer && node tools/check_units.mjs goblin orc goblin_archer
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Create `src/entities/rig/looksGoblin.js` exporting `GOBLIN_LOOKS` and register it in `src/entities/rig/looks.js` with Object.assign. Edit no other files.
Follow the format of `src/entities/rig/looksWarrior.js` (read it first): `{ idle, attack, colours, dims?, gear(j, D, C) }`, equipment attached to joints (j.head, j.torso, j.shL, j.wrR, j.hips ...). +z is forward, +x is the character's left, hands are at j.wrL / j.wrR with the hand near y=-0.06.
Each character must be recognisable by silhouette and use at least 5 colours. Under 120 lines.

- goblin: idle 'idle', attack 'stab'. Small (short legs, big head), green skin (colours.skin and hair), long pointed ears, yellow eyes, ragged brown vest, crude knife.
- orc: idle 'idle', attack 'slashHeavy'. Large and broad, dark green skin, two tusks, iron shoulder spike, big axe.
- goblin_archer: idle 'idle', attack 'shoot'. Like goblin with a red cap, small bow in j.wrL and quiver.
