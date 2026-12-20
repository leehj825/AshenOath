milestone: M11
check: test -f src/core/hover.js && grep -q 'showForecast' src/core/hover.js && grep -q 'createHover' src/core/battleController.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 60 lines. All UI text is Korean.

`src/ui/forecast.js` (showForecast, hideForecast) exists but is never used. Create `src/core/hover.js`: `export function createHover({ view, state, canvas, getSelected })` returning `{ dispose() }`.
On canvas `pointermove`: `const t = view.pick(e.clientX, e.clientY)`; if the selected player unit can attack an enemy at `t` (`getAttackTargets` in '../combat/actions.js'), call `showForecast(e.clientX, e.clientY, previewAttack(state, selected, enemy))`, otherwise `hideForecast()`. Also hide on `pointerleave` and in `dispose`.
In `src/core/battleController.js`: create it after the view (`getSelected: () => selected`) and call its `dispose()` in `dispose`.
