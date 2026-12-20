milestone: M13
check: node tools/accept2.mjs braziers
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit `src/map/mapgen.js` and `src/config.js` only.
config.js: add tileColors.brazier: 0xb5521e and terrain.brazier: Object.freeze({ def: 0, res: 0, moveCost: 1 }).
mapgen.js: just before the connectivity loop (`for (let iter = 0; iter < 60; iter++)`), set 2 random tiles to `{ type: 'brazier', blocked: true, h: 0 }`, only picking tiles that are not blocked and not inPlayerArea / inEnemyArea / a spawn. After that loop, turn any tile that has type 'brazier' but is not blocked back into the base type.
