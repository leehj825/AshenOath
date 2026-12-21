milestone: M18
check: grep -rq claimLegacies src --include=*.js --exclude=abilities.js && node tools/accept6.mjs legacy
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md section "직업 성장 (FFT식)".

Wire legacy skills (campaign.legacies, recorded in src/core/partyFlow.js around line 50: bran guardStrike, kael daggerThrow) into the protagonist. Grep where campaign.legacies is read or where a party event resolves; call claimLegacies(kailenUnit, campaign.legacies) whenever the party screen opens or right after a leave/die event is applied (whichever is a smaller change), so the protagonist gets those skills into unit.mastered and can equip them as sub skills. Idempotent. Add a Korean news/log line the first time a legacy skill is claimed ("<name>의 유산: <skill> 습득").
