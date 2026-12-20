milestone: M16
check: grep -qE "function burst\(x, y, color = " src/combat/effects.js && node tools/playthrough.mjs --seeds 1,3,4
Bug: `burst(x, y, color)` in src/combat/effects.js is called without a color, so three.js warns "parameter 'color' has value of undefined" on every hit.
Read only lines 85-105 of src/combat/effects.js using offset/limit. Give the parameter a default: `function burst(x, y, color = 0xffa040)`. Change nothing else.
If the check `node tools/playthrough.mjs --seeds 1,3,4` reports another problem, fix the cause in src/ with a small edit (never edit tools/).
