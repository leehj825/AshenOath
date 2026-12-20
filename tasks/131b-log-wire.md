milestone: M11
check: grep -q 'createLogPanel' src/ui/hud.js && ! grep -q 'state.log.slice(-3)' src/ui/hud.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 60 lines. All UI text is Korean.

In `src/ui/hud.js`: import `createLogPanel` from './logPanel.js', create it once in `createHud(root)`, remove the block that appends `state.log.slice(-3)` to the info lines, and call `logPanel.update(state.log || [])` in `update`.
