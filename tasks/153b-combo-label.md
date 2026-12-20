milestone: M13
check: grep -q 'comboMult' src/core/hover.js src/core/battleController.js && grep -q '협공' src/ui/forecast.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

`src/ui/forecast.js`: in `showForecast`, if `preview.combo > 1` append '  협공!' when `preview.flank` else '  영창 약점!'.
Then Grep for `showForecast(` and, at that caller only, add to the preview object `combo: comboMult(state, attacker, target)` and `flank: !target.chant` (comboMult from '../combat/actions.js'). Keep the diff small.
