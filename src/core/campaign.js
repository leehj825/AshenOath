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

export const nodeIndexOf = (zi, ni) => zi * NODES_PER_ZONE + ni;

export function nodeAt(index) {
  return { zoneIndex: Math.floor(index / NODES_PER_ZONE), nodeIndex: index % NODES_PER_ZONE };
}

// 월드맵에서 파티가 서 있는 노드 번호. 예전 저장에는 없으므로 마지막으로 깬 곳을 쓴다.
export function partyPosition(c) {
  if (Number.isInteger(c.at)) return c.at;
  const last = c.cleared[c.cleared.length - 1];
  if (!last) return 0;
  const [zi, ni] = last.split('-').map(Number);
  return nodeIndexOf(zi, ni);
}

// 걸어갈 수 있는 곳: 깬 곳과 지금의 목표
export function isNodeVisitable(c, zi, ni) {
  return c.cleared.includes(nodeId(zi, ni)) || isNodeAvailable(c, zi, ni);
}

// 그 권역에서 자유 전투를 할 때의 적 레벨: 파티 평균을 권역 범위 안으로
export function skirmishAt(c, index, partyLevel) {
  const { zoneIndex } = nodeAt(index);
  const [lo, hi] = CONFIG.campaign.zoneLevels[zoneIndex];
  return { zoneIndex, level: Math.max(lo, Math.min(hi, partyLevel)) };
}

export function averageLevel(c) {
  const levels = (c.roster ?? []).filter((e) => !c.party || c.party.some((m) => m.charId === e.charId)).map((e) => e.level ?? 1);
  return levels.length ? Math.round(levels.reduce((a, b) => a + b, 0) / levels.length) : 1;
}

export function isNodeAvailable(c, zi, ni) {
  return !c.finished && !c.endless && zi === c.zoneIndex && ni === c.nodeIndex;
}
