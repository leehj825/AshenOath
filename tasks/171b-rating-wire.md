milestone: M14
check: grep -q 'rateBattle(' src/core/battleController.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/core/battleController.js`. In maybeEnd, when the player wins: const r = rateBattle(state); give r.bonusExp to each living player unit with grantExp (src/core/growth.js), and if r.bonusExp > 0 call showBanner with a Korean message like '무손실·속전 보너스 +40 EXP' (check showBanner's signature in src/ui/banner.js). Make sure this happens before onEnd collects the roster.
