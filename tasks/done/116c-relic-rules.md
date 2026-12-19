milestone: M10
Read WORLD_LORE.md and CHARACTERS.md first if the task involves story or dialogue text (all in-game text is Korean). OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if an intended change breaks it). Large files: Grep for the target spot, then Read only that range with offset/limit. Keep each NEW file under 120 lines. Done when `npm run build` and `npm test` pass.
This is ONE SMALL STEP of a split feature: touch only the file(s) named below and do not do work that belongs to the other steps. Start editing quickly.
Edit ONLY `src/core/torch.js`, `src/core/camp.js`, `src/core/turnManager.js` with minimal checks of `state.modifiers` so at least 4 flag effects from relics.js actually work.
