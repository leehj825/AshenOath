milestone: M5
Edit `src/config.js` (pure). Add ONE key to CONFIG (nested `Object.freeze`), keeping all existing keys unchanged:
`campaign: { mapW: 12, mapH: 12, zoneCount: 5, nodesPerZone: 3, zoneScale: 0.08, endless: { scalePerDepth: 0.12, baseCount: 4, maxCount: 10, bossEvery: 5 }, playerStarts: [[1,9],[2,10],[0,10],[0,9],[1,10],[3,9]], enemyArea: { x0: 7, y0: 0, x1: 11, y1: 4 }, spawns: [[11,0],[10,0],[11,1],[11,2]] }` (use frozen nested objects/arrays; `playerStarts`/`spawns` are frozen arrays of frozen `[x,y]` arrays).
Update `tests/config.test.js`: `CONFIG.campaign.zoneCount === 5`; `CONFIG.campaign.endless.maxCount === 10`; `CONFIG.campaign.playerStarts.length === 6`; `CONFIG.campaign.endless` is frozen.
Done when `npm test` passes.
