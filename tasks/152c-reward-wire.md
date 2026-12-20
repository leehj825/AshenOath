milestone: M13
check: grep -q 'showLootChoice(' src/main.js && grep -q 'rollLoot(' src/main.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/main.js`, function `onEnd`, ONLY the non-endless `winner === 'player'` branch. Import `rollLoot` from './core/rewards.js' and `showLootChoice` from './ui/rewardScreen.js'. Replace the automatic `pickLoot` + inventory push with: `showLootChoice(rollLoot(curNode?.zoneIndex ?? 0, isBoss, curState.rng), (lootId) => { ...push to inventory, then the rest of the branch unchanged, with loot = [lootId] })`. Keep collectRoster, completeNode, saveCampaign working. Do not touch the endless or defeat branches.
