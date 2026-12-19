milestone: M8
Read WORLD_LORE.md and CHARACTERS.md first if the task involves story or dialogue text (all in-game text is Korean). OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if an intended change breaks it). Large files: Grep for the target spot, then Read only that range with offset/limit. Keep each NEW file under 120 lines. Done when `npm run build` and `npm test` pass.
This is ONE SMALL STEP of a split feature: touch only the file(s) named below and do not do work that belongs to the other steps. Start editing quickly.
Edit ONLY `src/core/battleController.js` (Grep the after-move flow): after a player unit moves, show the menu from `src/ui/actionMenu.js` (공격/스킬/대기) calling the existing handlers. Diff under 30 lines.
