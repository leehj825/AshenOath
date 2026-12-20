milestone: M14
check: grep -q 'idle' src/core/battleView.js && npm run build --silent
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/core/battleView.js`. Idle breathing: in update(dt) accumulate time and for each living, visible, not-busy, not-acted unit mesh set mesh.scale.y = base * (1 + 0.025 * Math.sin(t * 2.6 + index)) where base = mesh.userData.baseScale. Name the function `idle`.
