milestone: M14
check: grep -q 'f.pop' src/combat/effects.js && npm run build --silent
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/combat/effects.js`. Floating numbers should punch: store `pop: true, sx, sy` on each floater; in update scale it from 2.0x down to 1x during the first 0.15s, then rise. For kind 'crit' or damage of 15 or more use 1.6x base size and orange color.
