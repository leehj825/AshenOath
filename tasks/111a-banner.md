milestone: M9
Read WORLD_LORE.md and CHARACTERS.md first if the task involves story or dialogue text (all in-game text is Korean). OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if an intended change breaks it). Large files: Grep for the target spot, then Read only that range with offset/limit. Keep each NEW file under 120 lines. Done when `npm run build` and `npm test` pass.
This is ONE SMALL STEP of a split feature: touch only the file(s) named below and do not do work that belongs to the other steps. Start editing quickly.
Create ONLY `src/ui/banner.js` (DOM): `showBanner(text,{color,duration})`, a wide cinematic banner sliding across the screen centre; queued if one is active. Do not wire it.
