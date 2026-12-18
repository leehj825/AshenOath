milestone: M5
Create `src/core/campaign.js` (pure). Imports: `CONFIG` from '../config.js'; `getZone, ZONES` from '../entities/zones.js'.
A campaign is a plain object: `{ zoneIndex: 0, nodeIndex: 0, cleared: [], finished: false, endlessUnlocked: false, endless: false, depth: 0, battles: 0 }`. `cleared` holds node ids like `'0-1'` = `zoneIndex + '-' + nodeIndex`.
Export:
- `createCampaign()` -> that object with the defaults above.
- `nodeId(zoneIndex, nodeIndex)` -> `zoneIndex + '-' + nodeIndex`.
- `getCurrentNode(c)` -> `{ zoneIndex, nodeIndex, nodeType, id }` for `c.zoneIndex`/`c.nodeIndex` (`nodeType` from `getZone(zoneIndex).nodes[nodeIndex]`).
- `completeNode(c)` -> marks the current node cleared (push its id once), `c.battles += 1`. Then: if the node was the last of the zone (nodeIndex === nodesPerZone-1): if `zoneIndex === zoneCount-1` set `c.finished = true`, `c.endlessUnlocked = true` (keep zoneIndex/nodeIndex unchanged) else `zoneIndex += 1`, `nodeIndex = 0`; otherwise `nodeIndex += 1`. Returns `{ zoneCleared: boolean, campaignCleared: boolean }`. Do nothing and return both false if `c.endless`.
- `startEndless(c)` -> if `c.endlessUnlocked`: `c.endless = true; c.depth = 0; return true`, else false.
- `completeEndless(c)` -> only when `c.endless`: `c.depth += 1; c.battles += 1`.
- `isNodeAvailable(c, zi, ni)` -> true only for the current node (`!c.finished && !c.endless && zi === c.zoneIndex && ni === c.nodeIndex`).
Create `tests/campaign.test.js`: new campaign is at 0-0 type 'battle'; completeNode x2 reaches 0-2 whose type is 'boss'; the boss completion returns zoneCleared true and moves to zone 1 node 0; completing 15 nodes sets finished true, endlessUnlocked true and the last return has campaignCleared true; `cleared` has 15 unique ids; `startEndless` is false before finishing and true after; `completeEndless` increments depth and battles; `completeNode` does nothing while endless; `isNodeAvailable(c,0,0)` true, `(0,1)` false.
Done when `npm test` passes.
