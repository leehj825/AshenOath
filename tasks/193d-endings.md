milestone: M17
check: node tools/accept5.mjs ending
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Edit ONLY `src/entities/story.js` (62 lines). Add and export `getEnding(flags)` returning an array of {speaker,text} (4-7 lines, plain Korean, NO names 알드릭/리라): flags?.seren_fate === 'slain' -> ending where 카일런 carries the ash alone; 'spared' -> ending where 카일런 and 세렌 walk on together; otherwise a neutral ending. Speakers: 내레이션, 카일런, 보린, 미라 (세렌 only for 'spared'). Keep STORY.ending as is for now (just do not use old names inside getEnding). If tests/story.test.js fails because of this, adjust only that assertion.
