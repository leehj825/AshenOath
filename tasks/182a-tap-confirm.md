milestone: M16
check: node tools/accept4.mjs tap
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Create ONLY `src/core/tapConfirm.js`: `createTapConfirm()` returns { tap(key), reset() }. tap(key): if key equals the remembered key return 'confirm' and clear the memory, otherwise remember key and return 'preview'. reset() clears. Pure JS, no DOM.
