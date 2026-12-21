milestone: M17
check: [ "$(grep -rl lootBonus src | wc -l)" -ge 2 ]
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Wire trait 'plunder'. Grep src/core/rewards.js and src/ui/rewardScreen.js for how many loot choices/items are offered. When any living player unit has lootBonus(unit) > 0, offer one extra choice (or +1 item) in the reward. Keep it a small change in one file (rewards.js preferred); rewards for old saves/6-hero parties without the trait are unchanged.
