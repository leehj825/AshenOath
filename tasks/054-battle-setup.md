milestone: M5
Create `src/core/battleSetup.js` (pure). Imports: `CONFIG` from '../config.js'; `createState, createUnit, scaleUnit` from './state.js'; `startPhase` from './turnManager.js'; `generateMap` from '../map/mapgen.js'; `buildEncounter, buildEndlessEncounter` from './encounter.js'; `getCurrentNode` from './campaign.js'; `getZone` from '../entities/zones.js'.
Export `setupBattle(campaign, rng, seed)` -> a ready game state:
1) If `campaign.endless`: `zoneIndex = campaign.depth % 5`, `enc = buildEndlessEncounter(campaign.depth, rng)`. Else: `node = getCurrentNode(campaign)`, `enc = buildEncounter({ zoneIndex: node.zoneIndex, nodeIndex: node.nodeIndex, nodeType: node.nodeType }, rng)`.
2) `grid = generateMap(seed, getZone(zoneIndex).id)`.
3) Player units, fixed order and positions from `CONFIG.campaign.playerStarts`: classes ['warrior','dwarf','archer','mage','cleric','rogue'], ids 'p1'..'p6', names from the class (default of createUnit).
4) Enemy units: `scaleUnit(createUnit(e.id, e.classId, e.x, e.y), enc.scale)` for each `enc.enemies`.
5) `state = createState(grid, [...players, ...enemies], { spawns: CONFIG.campaign.spawns.map(([x,y]) => ({x,y})), rng })`; `state.zoneIndex = zoneIndex`; `startPhase(state, 'player')`; return state.
Create `tests/battleSetup.test.js` (`makeRng`, `createCampaign`, `completeNode`): a new campaign gives 6 player units at the playerStarts, 3 goblin-family enemies, phase 'player', turn 1, torch 10, spawns length 4, `state.zoneIndex === 0`; after finishing 15 nodes and `startEndless`, `setupBattle` gives enemies count 4 and `zoneIndex 0`; boss node (complete 2 nodes first) has 'ogre' among enemies with maxHp 80 (scale 1); zone 4 enemies have maxHp greater than the base class maxHp; same seed + same rng seed gives the same enemy positions; no unit stands on a blocked tile for seeds 1..20.
Done when `npm test` passes.
