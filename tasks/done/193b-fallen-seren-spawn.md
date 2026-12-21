milestone: M17
check: node tools/accept5.mjs fallenSeren
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Edit ONLY `src/core/battleSetup.js` (read lines 40-141). In the non-endless branch, when zoneIndex === 3 and the node is the boss node and `campaign.flags?.seren_betrayed` is true and `campaign.flags.seren_fate` is not set: add one enemy createUnit('seren_e','fallen_seren',x,y,'세렌') scaled with scaleUnit(enc.scale like other enemies) on a free walkable tile next to the boss (unitAt/grid helpers). It must not break the commander objective (the boss is still the commander). Other battles must be unaffected.
