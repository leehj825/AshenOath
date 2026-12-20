milestone: M16
check: grep -q "lastMoved.unit.moved" src/core/battleController.js
Bug: right click / Esc "cancel move" still works on a move made in an EARLIER turn, so a unit teleports back to an old position (even on top of an enemy).
Edit only the function cancelMove in src/core/battleController.js (about line 232; find it with search, read only that range with offset/limit, do not read the entire file).
- Return early unless lastMoved exists, lastMoved.unit.acted is false AND lastMoved.unit.moved is true (write the condition using `lastMoved.unit.moved`).
- Also return early if another living unit now stands on (lastMoved.x, lastMoved.y). `unitAt(state, x, y)` is already imported.
Change nothing else.
