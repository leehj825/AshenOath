milestone: M13
check: node tools/accept2.mjs chantai
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/entities/enemyAI.js`. In `pickFoe`, before the existing ash_wolf / nearest logic: if any foe has a truthy `chant`, choose the nearest among the chanting foes. Otherwise behave as before.
