milestone: M13
check: grep -q 'createChantRenderer(' src/core/battleView.js && grep -q 'chant.update' src/core/battleView.js && grep -q 'chant.dispose' src/core/battleView.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/core/battleView.js`. Import `createChantRenderer` from '../map/chantRenderer.js'. Create `const chant = createChantRenderer(scene.scene, grid);` next to the intent lines, call `chant.update(state)` in `refresh` and `chant.dispose()` in `dispose`.
