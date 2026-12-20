milestone: M14
check: grep -q 'function sparks' src/combat/effects.js && grep -q 'function dust' src/combat/effects.js && npm run build --silent
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/combat/effects.js` (a `particles` array already exists and is unused). Add `sparks(x, y, color = 0xffd060)`: 14 small boxes flying outward from tile height +0.7 with gravity, fading over 0.45s. Add `dust(x, y)`: 8 flat grey-brown puffs at tile height +0.1 spreading horizontally and growing, fading over 0.4s. Update them in update(dt), dispose them in clear(), export both.
