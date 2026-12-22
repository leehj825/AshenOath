milestone: M16
check: node tools/accept4.mjs wolfWire && node tools/check_units.mjs ash_wolf
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Edit ONLY `src/core/animator.js` (107 lines, read it all). Meshes with userData.creature (and no rig) must animate: in add(mesh) accept them and register state like the rig branch (idle clip 'idle', same onTween handling: 'lunge' -> face the target and play 'bite', 'knock' -> 'hit', 'die' -> 'die'). In update(), for creature entries use the same one-shot / run-vs-idle selection (run while moving; durations bite 0.7, hit 0.4, die 0.9; die holds its last pose), advance the entry time and call creature.pose(clipName, time) instead of bone sampling. play() and current() must also work for creature meshes. Do not change the behaviour for biped rig meshes.
