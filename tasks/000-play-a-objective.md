milestone: M16
check: node tools/accept_fix.mjs objective
Bug: battle objectives are never applied. In src/core/battleSetup.js (short file) `createObjective` is imported and `pickObjective(zoneIndex, nodeIndex, nodeType)` is defined, but `state.objective` is never assigned.
Fix only src/core/battleSetup.js, inside setupBattle, just before `startPhase(state, 'player');`:
- endless campaign (campaign.endless is true): state.objective = createObjective('rout');
- otherwise: const node = getCurrentNode(campaign); state.objective = createObjective(pickObjective(node.zoneIndex, node.nodeIndex, node.nodeType));
Change nothing else.
