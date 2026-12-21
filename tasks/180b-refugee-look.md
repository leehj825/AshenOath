milestone: M16
check: node tools/check_rig.mjs looks refugee && node tools/check_units.mjs refugee
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Create `src/entities/rig/looksCivilian.js` exporting `CIVILIAN_LOOKS` with one entry `refugee` and register it in `src/entities/rig/looks.js` with Object.assign. Edit no other files.
Follow the format of `src/entities/rig/looksPriest.js` (read it first): { idle, attack, colours, dims?, gear(j, D, C) }. idle 'idle', attack 'stab'. A ragged villager: patched brown cloth tunic, a grey shawl over the shoulders, tousled hair, small bundle sack on the back (j.torso), worried look is not needed. At least 5 colours, under 80 lines.
