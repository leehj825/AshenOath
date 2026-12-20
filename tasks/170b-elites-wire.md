milestone: M14
check: grep -q 'applyElite(' src/core/battleSetup.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/core/battleSetup.js`. After enemies are created: from zoneIndex 1 on (and always in endless), pick 1 non-boss enemy (2 when zoneIndex >= 3) with rng and applyElite with a random key of ELITES. Skip bosses (check how encounter.js marks them). Existing tests must pass.
