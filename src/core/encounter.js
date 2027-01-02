// Campaign & endless-encounter builder (pure, GAME_DATA §4 기준)

import { CONFIG } from '../config.js';
import { getZone } from '../entities/zones.js';
import { pick, randInt, shuffle } from './rng.js';

function areaTiles() {
  const a = CONFIG.campaign.enemyArea;
  const tiles = [];
  for (let y = a.y0; y <= a.y1; y++) {
    for (let x = a.x0; x <= a.x1; x++) {
      tiles.push({ x, y });
    }
  }
  return tiles;
}

function makeEnemies(zoneIndex, rng, { boss, poolCount }) {
  const zone = getZone(zoneIndex);
  const tiles = shuffle(rng, areaTiles());

  const classIds = [];
  if (boss) classIds.push(zone.boss);
  for (let i = 0; i < poolCount; i++) classIds.push(pick(rng, zone.pool));

  return classIds.map((classId, i) => {
    const t = tiles[i];
    return { id: 'e' + i, classId, x: t.x, y: t.y };
  });
}

export function buildEncounter({ zoneIndex, nodeIndex, nodeType, scale }, rng) {
  const bonus =
    scale === undefined && nodeType !== 'boss'
      ? CONFIG.campaign.normalZoneBonus[zoneIndex] ?? 0
      : 0;
  const effectiveScale =
    scale === undefined ? 1 + CONFIG.campaign.zoneScale * zoneIndex + bonus : scale;

  let isBoss = false;
  let poolCount;
  if (nodeType === 'boss') {
    isBoss = true;
    poolCount = 2 + Math.floor(zoneIndex / 2);
  } else {
    poolCount = 3 + nodeIndex + Math.floor(zoneIndex / 2);
  }

  return { enemies: makeEnemies(zoneIndex, rng, { boss: isBoss, poolCount }), scale: effectiveScale };
}

// 자유 전투: 그 권역의 병종만, 보스 없이. 강함은 적 레벨의 스토리 전투에 맞춘다.
export function buildSkirmish({ zoneIndex, level }, rng) {
  const levels = CONFIG.campaign.storyLevels;
  // 같은 레벨 근처의 스토리 일반전 배율을 빌려 조금 약하게 한다
  let node = 0;
  levels.forEach((l, i) => { if (i % 3 !== 2 && l <= level) node = i; });
  const zone = Math.floor(node / 3);
  const scale = (1 + CONFIG.campaign.zoneScale * zone + (CONFIG.campaign.normalZoneBonus[zone] ?? 0));
  const count = 3 + randInt(rng, 0, 1) + Math.floor(zoneIndex / 2);
  return { enemies: makeEnemies(zoneIndex, rng, { boss: false, poolCount: count }), scale, storyScale: CONFIG.campaign.storyScale[node] * 0.9 };
}

export function buildEndlessEncounter(depth, rng) {
  const endless = CONFIG.campaign.endless;
  const zoneIndex = depth % 5;
  const deep = Math.max(0, depth - 20);
  const scale = 1 + endless.scalePerDepth * Math.pow(depth, endless.scaleExponent) + endless.deepScalePerDepth * deep;
  const count = Math.min(endless.maxCount, endless.baseCount + Math.floor(depth / 2));

  const isBoss = (depth + 1) % endless.bossEvery === 0;
  const poolCount = isBoss ? count - 1 : count;

  return { enemies: makeEnemies(zoneIndex, rng, { boss: isBoss, poolCount }), scale };
}

export default { buildEncounter, buildEndlessEncounter };
