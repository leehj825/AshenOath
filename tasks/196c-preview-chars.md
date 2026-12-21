milestone: M17
check: grep -q CHARACTERS src/preview.js
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Edit ONLY `src/preview.js` (and `models.html` only if a new container element is needed). The /models.html page lists class models today. Add a section '인물' that shows the six CHARACTERS: for each, a turntable model built with createUnitMesh({id, classId: JOBS[startJob].classId, team:'player', charId, jobId: startJob}), the character name and trait below, and a job <select> (all JOBS) that rebuilds the model with the chosen jobId/classId. Keep the existing class section and clip buttons working.
