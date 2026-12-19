// 5권역 캠페인 진행/무한 회랑 상태 관리 (순수)

import { CONFIG } from '../config.js';
import { getZone } from '../entities/zones.js';

const ZONE_COUNT = CONFIG.campaign.zoneCount;
const NODES_PER_ZONE = CONFIG.campaign.nodesPerZone;

export function createCampaign() {
  return { zoneIndex: 0, nodeIndex: 0, cleared: [], inventory: [], relics: [], bonds: {}, finished: false, endlessUnlocked: false, endless: false, depth: 0, battles: 0, ending: null };
}

export function nodeId(zoneIndex, nodeIndex) {
  return zoneIndex + '-' + nodeIndex;
}

export function getCurrentNode(c) {
  const nodeType = getZone(c.zoneIndex).nodes[c.nodeIndex];
  return { zoneIndex: c.zoneIndex, nodeIndex: c.nodeIndex, nodeType, id: nodeId(c.zoneIndex, c.nodeIndex) };
}

export function completeNode(c) {
  if (c.endless) return { zoneCleared: false, campaignCleared: false };

  const id = nodeId(c.zoneIndex, c.nodeIndex);
  if (!c.cleared.includes(id)) c.cleared.push(id);
  c.battles += 1;

  const lastOfZone = c.nodeIndex === NODES_PER_ZONE - 1;
  let zoneCleared = false;
  let campaignCleared = false;

  if (lastOfZone) {
    zoneCleared = true;
    if (c.zoneIndex === ZONE_COUNT - 1) {
      c.finished = true;
      c.endlessUnlocked = true;
      campaignCleared = true;
    } else {
      c.zoneIndex += 1;
      c.nodeIndex = 0;
    }
  } else {
    c.nodeIndex += 1;
  }

  return { zoneCleared, campaignCleared };
}

export function startEndless(c) {
  if (c.endlessUnlocked) {
    c.endless = true;
    c.depth = 0;
    return true;
  }
  return false;
}

export function completeEndless(c) {
  if (c.endless) {
    c.depth += 1;
    c.battles += 1;
  }
}

export function isNodeAvailable(c, zi, ni) {
  return !c.finished && !c.endless && zi === c.zoneIndex && ni === c.nodeIndex;
}
