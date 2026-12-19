milestone: M10
Read WORLD_LORE.md and CHARACTERS.md first if the task involves story or dialogue text (all in-game text is Korean). OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if an intended change breaks it). Large files: Grep for the target spot, then Read only that range with offset/limit. Keep each NEW file under 120 lines. Done when `npm run build` and `npm test` pass.
This is ONE SMALL STEP of a split feature: touch only the file(s) named below and do not do work that belongs to the other steps. Start editing quickly.
Edit ONLY `src/core/save.js`, `src/core/campaign.js` and `src/core/battleSetup.js`: store `relics: []` in the endless save state (old saves load) and call applyRelics at battle start.
