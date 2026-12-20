milestone: M15
check: node tools/check_rig.mjs looks ogre ash_knight ash_lord && node tools/check_units.mjs ogre ash_knight ash_lord
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Create `src/entities/rig/looksBoss.js` exporting `BOSS_LOOKS` and register it in `src/entities/rig/looks.js` with Object.assign. Edit no other files.
Follow the format of `src/entities/rig/looksWarrior.js` (read it first): `{ idle, attack, colours, dims?, gear(j, D, C) }`, equipment attached to joints (j.head, j.torso, j.shL, j.wrR, j.hips ...). +z is forward, +x is the character's left, hands are at j.wrL / j.wrR with the hand near y=-0.06.
Each character must be recognisable by silhouette and use at least 5 colours. Under 120 lines.

The unit's baseScale already makes bosses bigger; keep dims near normal height (under 2.0).
- ogre: idle 'idle', attack 'slashHeavy'. Very wide body, big belly, small head with tusks, loincloth, huge spiked club.
- ash_knight: idle 'idleSword', attack 'slashHeavy'. Black plate armour, horned full helm with glowing orange eye slit, tattered dark cape, greatsword.
- ash_lord: idle 'idleStaff', attack 'cast'. Dark robe with skirt, burning crown (orange/red cones), glowing eyes, long cape, ember orb staff.
