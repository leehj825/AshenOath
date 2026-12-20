milestone: M15
check: node tools/check_rig.mjs looks dwarf archer && node tools/check_units.mjs dwarf archer
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Create `src/entities/rig/looksRanger.js` exporting `RANGER_LOOKS` and register it in `src/entities/rig/looks.js` with Object.assign. Edit no other files.
Follow the format of `src/entities/rig/looksWarrior.js` (read it first): `{ idle, attack, colours, dims?, gear(j, D, C) }`, equipment attached to joints (j.head, j.torso, j.shL, j.wrR, j.hips ...). +z is forward, +x is the character's left, hands are at j.wrL / j.wrR with the hand near y=-0.06.
Each character must be recognisable by silhouette and use at least 5 colours. Under 120 lines.

- dwarf: idle 'idle', attack 'slashHeavy'. dims: short legs (shin 0.24, thigh 0.24), wide (shoulderHalf 0.27, headR 0.19). Big red beard and moustache, horned iron helmet, leather apron with gold buckle, a large two-handed hammer in j.wrR (long wooden shaft, steel head).
- archer: idle 'idle', attack 'shoot'. Green tunic and hood, blond hair, leather bracers, quiver with arrows on the back, a tall curved bow in j.wrL (torus arc + string).
