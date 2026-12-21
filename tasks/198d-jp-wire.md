milestone: M18
check: node tools/accept6.mjs abilities && grep -rq awardBattleJp src --include=*.js --exclude=abilities.js && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md section "직업 성장 (FFT식)".

Wire JP gain into the real game. Grep where a battle ends and rewards/exp are granted (try grantExp, victory, rewards, battleController, campaign) and call awardBattleJp(playerUnits, { victory }) exactly once per finished battle, for player-team units only (both victory and defeat if the game has a defeat-end path). Also add one Korean line to the existing battle result/news text showing "JP +N" if a result summary already exists; do not build new UI. Read only the specific lines you need.
