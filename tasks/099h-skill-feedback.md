milestone: M8
check: grep -q cooldowns src/ui/hud.js && grep -qE "r\.damage" src/core/battleController.js
OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if this intended change breaks it). All in-game text is Korean. Touch only the files named below; small targeted Edits. Start editing quickly.
Done ONLY when `npm test`, `npm run build` and the `check:` command above all pass. Run the check yourself. Never edit tools/.
Edit `src/ui/hud.js` and `src/core/battleController.js` (Grep `skill`). Skill buttons show remaining cooldown, e.g. '강타 (대기 1)', and a title with the skill description. After a non-chant damage skill, float '-damage' (today it wrongly shows '영창!'), then call view.refresh so pushed units are redrawn. Clicking a skill highlights its valid targets.
