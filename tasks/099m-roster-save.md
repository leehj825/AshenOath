milestone: M8
check: grep -q collectRoster src/main.js && grep -q loot src/main.js
OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if this intended change breaks it). All in-game text is Korean. Touch only the files named below; small targeted Edits. Start editing quickly.
Done ONLY when `npm test`, `npm run build` and the `check:` command above all pass. Run the check yourself. Never edit tools/.
Edit `src/main.js` onEnd only (Grep it). On victory set campaign.roster = collectRoster(curState.units) before saveCampaign; add one item id from src/entities/items.js (stronger tiers in later zones, always one after a boss) to campaign.inventory and pass it as `loot` to showResult (check the loot format in src/ui/screens.js). Apply to endless victory too.
