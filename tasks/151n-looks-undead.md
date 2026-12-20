milestone: M15
check: node tools/check_rig.mjs looks goblin_shaman skeleton shield_guard && node tools/check_units.mjs goblin_shaman skeleton shield_guard
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Create `src/entities/rig/looksUndead.js` exporting `UNDEAD_LOOKS` and register it in `src/entities/rig/looks.js` with Object.assign. Edit no other files.
Follow the format of `src/entities/rig/looksWarrior.js` (read it first): `{ idle, attack, colours, dims?, gear(j, D, C) }`, equipment attached to joints (j.head, j.torso, j.shL, j.wrR, j.hips ...). +z is forward, +x is the character's left, hands are at j.wrL / j.wrR with the hand near y=-0.06.
Each character must be recognisable by silhouette and use at least 5 colours. Under 120 lines.

- goblin_shaman: idle 'idleStaff', attack 'cast'. Small green, feather headdress, purple cloth, bone-topped staff.
- skeleton: idle 'idle', attack 'slash'. Thin bone limbs (set bone colours for body/legs/skin/shoes), dark eye sockets, ribs on the torso, rusty sword.
- shield_guard: idle 'idleSword', attack 'slash'. Bulky armour, closed helmet with visor slit, a huge tower shield on j.wrL with an emblem, short spear.
