milestone: M15
check: grep -q 'createAnimator' src/core/battleView.js && grep -q 'anim.update(' src/core/battleView.js && grep -q 'anim.add(' src/core/battleView.js && npm run build --silent
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Edit ONLY `src/core/battleView.js`. `import { createAnimator } from './animator.js'`; create `const anim = createAnimator()` in createBattleView.
Call `anim.add(mesh)` right after every createUnitMesh + placeUnitMesh (both places). In the view's update(dt) call `anim.update(dt)`.
