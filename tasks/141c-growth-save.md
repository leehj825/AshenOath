milestone: M12
check: node tools/accept.mjs persist
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 30 lines. All UI text is Korean.

Edit ONLY `src/core/roster.js`. `collectRoster` must also copy `oath`, `scars`, `together`, `learned` from each unit.
`applyRoster` must copy those four fields back onto the unit when present in the entry (copy arrays/objects, do not share references), and push every id in `learned` into `unit.skills` if not already there.
