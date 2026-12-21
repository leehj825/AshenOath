milestone: M17
check: grep -q fuseJobs src/ui/partyScreen.js
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Edit ONLY `src/ui/partyScreen.js`. When `flags.fusionUnlocked` and unit.fusions < unit.fusionMax and the unit owns at least two jobs that form a recipe, show a '직업 합성' row: for every valid recipe pair among ownedJobs(u) a button '<A> + <B> → <hybrid name>' calling fuseJobs(u, a, b, flags) then the existing refresh. Add one line of Korean help text: '합성에 쓴 직업은 다시 고를 수 없습니다.'
