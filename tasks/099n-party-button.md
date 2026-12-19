milestone: M8
check: grep -q showPartyScreen src/main.js
OVERRIDE of the test rule: do NOT write new tests. Existing tests must still pass (fix an old test minimally only if this intended change breaks it). All in-game text is Korean. Touch only the files named below; small targeted Edits. Start editing quickly.
Done ONLY when `npm test`, `npm run build` and the `check:` command above all pass. Run the check yourself. Never edit tools/.
Edit `src/main.js` only. While on the world map show a fixed button '파티 관리' (hide it elsewhere) that opens showPartyScreen (src/ui/partyScreen.js; Grep its signature). Build the party units with createUnit + applyRoster(campaign.roster) for the 6 classes; onChange: campaign.roster = collectRoster(party) and saveCampaign. Keep inventory in campaign.inventory.
