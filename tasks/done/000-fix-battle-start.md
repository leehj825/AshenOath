milestone: M14
check: node tools/smoke_battle.mjs
Bug: the battle freezes right after the first unit appears ("Cannot access 'anim' before initialization").
In `src/core/battleView.js` function createBattleView: move the line `const anim = createAnimator();` UP, above `const meshes = new Map();`, so it is declared before the loop that calls `anim.add(m)`.
Change nothing else. Read only that file, make one small edit, do not write tests.
