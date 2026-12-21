milestone: M16
check: grep -q 'ash_wolf' src/preview.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Edit ONLY src/preview.js (read it first, it is small). Make the character check page /models.html also list ash_wolf (the creature one built by createUnitMesh) and let the existing idle/attack/run/hit/die buttons drive it through the animator (anim.play(m, 'bite') for creature meshes where the biped uses look.attack).
