milestone: M17
check: grep -q getEnding src/main.js
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Edit ONLY `src/main.js` (Grep STORY.ending). Replace the use of STORY.ending with getEnding(campaign.flags) (import from ./entities/story.js). Nothing else.
