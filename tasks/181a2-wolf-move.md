milestone: M16
check: node tools/accept4.mjs wolfMove && node tools/accept4.mjs wolfBody
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Edit ONLY `src/entities/rig/wolfRig.js` (read it all, it is short). In pose(name, t), after resetting to rest, add two motions as pure functions of t seconds: idle = slow breathing (chest/body y bob), tail sway (tail.rotation.y = sin(t*2)*0.3), head bob; run = diagonal gallop (legFL/legBR rotation.x = sin(t*14)*0.8, legFR/legBL rotation.x = sin(t*14+PI)*0.8), body bob (position.y), tail streaming back (tail.rotation.x). Keep the file under 120 lines. bite/hit/die stay as plain reset for now.
