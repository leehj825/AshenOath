// 전투 초기화: 캠페인/무한 노드 -> 배치·유닛·상태 생성 (순수)

import { CONFIG } from '../config.js';
import { createState, createUnit, scaleUnit, unitAt, easeEnemy } from './state.js';
import { getTile, manhattan } from '../map/grid.js';
import { startPhase } from './turnManager.js';
import { generateMap } from '../map/mapgen.js';
import { buildEncounter, buildEndlessEncounter, buildSkirmish } from './encounter.js';
import { getCurrentNode } from './campaign.js';
import { getZone } from '../entities/zones.js';
import { pickCurse } from './curses.js';
import { applyRoster } from './roster.js';
import { createObjective } from './objectives.js';
import { applyRelics } from '../entities/relics.js';
import { applyOath } from '../entities/oaths.js';
import { applyScars } from '../entities/scars.js';
import { randInt, shuffle } from './rng.js';
import { applyElite, ELITES } from '../entities/elites.js';
import { createPartyUnit } from './party.js';
import { isKaelAway } from './partyFlow.js';
import { getQuest } from '../story/sideQuests.js';

// 권역 보스의 이야기 속 이름 (캠페인 전용, 없으면 병종 이름)
const BOSS_NAMES = ['도만', '마사', '그렌'];

const PLAYER_CLASSES = ['warrior', 'dwarf', 'archer', 'mage', 'cleric', 'rogue'];

function buildPlayers(campaign) {
  if (Array.isArray(campaign.party) && campaign.party.length > 0) {
    return campaign.party.map((member, i) => {
      const start = CONFIG.campaign.playerStarts[i];
      return createPartyUnit(member, start[0], start[1]);
    });
  }
  return PLAYER_CLASSES.map((classId, i) => {
    const start = CONFIG.campaign.playerStarts[i];
    return createUnit('p' + (i + 1), classId, start[0], start[1]);
  });
}

function scaleEnemyDescs(enc, zoneIndex, party) {
  if (!Array.isArray(party) || party.length === 0) return enc.enemies;
  const n = party.length;
  const keepCount = Math.max(2, Math.ceil(enc.enemies.length * Math.max(n / 6, 0.34)));
  if (keepCount >= enc.enemies.length) return enc.enemies;
  const bossId = getZone(zoneIndex).boss;
  const kept = [];
  for (const e of enc.enemies) if (e.classId === bossId) kept.push(e);
  for (const e of enc.enemies) {
    if (kept.length >= keepCount) break;
    if (!kept.includes(e)) kept.push(e);
  }
  return kept;
}

function pickObjective(zoneIndex, nodeIndex, nodeType) {
  if (nodeType === 'boss') return 'commander';
  if (zoneIndex === 0 && nodeIndex === 1) return 'survive';
  if (zoneIndex === 1 && nodeIndex === 0) return 'escort';
  if (zoneIndex === 2 && nodeIndex === 1) return 'commander';
  return 'rout';
}

export function setupBattle(campaign, rng, seed, { easy = false, skirmish = null, quest = null } = {}) {
  let zoneIndex;
  let enc;
  let curse = null;
  const side = quest ? getQuest(quest) : null;
  if (side) {
    zoneIndex = side.theme;
    enc = buildEncounter({ ...side.enemy, nodeType: 'battle' }, rng);
  } else if (skirmish) {
    zoneIndex = skirmish.zoneIndex;
    enc = buildSkirmish(skirmish, rng);
  } else if (campaign.endless) {
    zoneIndex = campaign.depth % 5;
    enc = buildEndlessEncounter(campaign.depth, rng);
    curse = pickCurse(rng, campaign.depth);
  } else {
    const node = getCurrentNode(campaign);
    zoneIndex = node.zoneIndex;
    enc = buildEncounter(
      { zoneIndex: node.zoneIndex, nodeIndex: node.nodeIndex, nodeType: node.nodeType },
      rng
    );
  }

  const grid = generateMap(seed, getZone(zoneIndex).id);

  // 카엘은 방어전에서는 처음부터, 대장간 전투에서는 3턴에 수로로 합류한다
  const drain = !side && !skirmish && !campaign.endless && campaign.zoneIndex === 3
    && campaign.nodeIndex === 1 && isKaelAway(campaign);
  const players = buildPlayers(quest === 'village' || drain
    ? { ...campaign, party: [...campaign.party, { charId: 'kael', jobId: 'rogue' }] }
    : campaign);

  // 외전은 파티가 적어도 적의 수를 줄이지 않는다
  const enemyDescs = side ? enc.enemies : scaleEnemyDescs(enc, zoneIndex, campaign.party);
  const node = campaign.endless || skirmish || side ? null : getCurrentNode(campaign);
  // 보통 난이도의 스토리·자유 전투는 적 레벨만큼 더 강하다
  let level = null;
  let boost = 1;
  if (side) {
    level = CONFIG.campaign.storyLevels[side.level];
    boost = CONFIG.campaign.storyScale[side.level] * side.scale;
  } else if (skirmish) {
    level = skirmish.level;
    boost = enc.storyScale;
  } else if (node) {
    const i = node.zoneIndex * 3 + node.nodeIndex;
    level = CONFIG.campaign.storyLevels[i];
    boost = CONFIG.campaign.storyScale[i];
  }
  if (easy) boost = 1;
  const objectiveType = side ? side.objective.type
    : node ? pickObjective(node.zoneIndex, node.nodeIndex, node.nodeType) : 'rout';
  // 보스가 없는 지휘관전은 적 하나를 사령술사 지휘관으로 세운다
  const needsCommander = objectiveType === 'commander' && node?.nodeType !== 'boss';

  const enemies = enemyDescs.map((e, i) => {
    const classId = needsCommander && i === 0 ? 'necromancer' : e.classId;
    const unit = scaleUnit(createUnit(e.id, classId, e.x, e.y), enc.scale * boost);
    if (level) unit.level = level;
    if (needsCommander && i === 0) {
      unit.commander = true;
      unit.name = '지휘관 사령술사';
    }
    if (node?.nodeType === 'boss' && classId === getZone(zoneIndex).boss) {
      unit.name = BOSS_NAMES[zoneIndex] ?? unit.name;
    }
    return unit;
  });

  const state = createState(grid, [...players, ...enemies], {
    spawns: CONFIG.campaign.spawns.map(([x, y]) => ({ x, y })),
    rng,
  });
  state.zoneIndex = zoneIndex;
  if (skirmish) state.skirmish = skirmish;
  if (
    node &&
    zoneIndex === 3 &&
    campaign.nodeIndex === 2 &&
    campaign.flags?.seren_betrayed &&
    !campaign.flags.seren_fate
  ) {
    const boss = getZone(3).boss;
    const leader = state.units.find((u) => u.team === 'enemy' && u.classId === boss);
    const offsets = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [dx, dy] of offsets) {
      const x = leader.x + dx;
      const y = leader.y + dy;
      const tile = getTile(grid, x, y);
      if (tile && !tile.blocked && !unitAt(state, x, y)) {
        const fallen = scaleUnit(createUnit('seren_e', 'fallen_seren', x, y, '세렌'), enc.scale * boost);
        state.units.push(fallen);
        break;
      }
    }
  }
  state.bonds = campaign.bonds || {};
  applyRoster(state.units, campaign.roster);
  for (const u of state.units) {
    if (u.team === 'player') {
      applyOath(u);
      applyScars(u);
      u.baseAtk = u.atk;
      u.baseDef = u.def;
      if (skirmish) u.foeLevel = skirmish.level;
    }
  }
  if (!skirmish && !side && (campaign.endless || zoneIndex >= 1)) {
    const bossId = getZone(zoneIndex).boss;
    const nonBoss = shuffle(
      rng,
      state.units.filter((u) => u.team === 'enemy' && u.classId !== bossId && !u.commander && u.id !== 'seren_e')
    );
    const count = zoneIndex >= 3 ? 2 : 1;
    const keys = Object.keys(ELITES);
    for (let i = 0; i < count && i < nonBoss.length; i++) {
      applyElite(nonBoss[i], keys[randInt(rng, 0, keys.length - 1)]);
    }
  }
  applyRelics(state, campaign.relics || []);
  if (curse) {
    state.modifiers = { ...state.modifiers, ...curse.flag };
    state.curse = curse;
  }
  if (side) {
    state.quest = side.id;
    const { type, ...params } = side.objective;
    state.objective = createObjective(type, params);
  } else if (!node) {
    state.objective = createObjective('rout');
  } else {
    state.objective = createObjective(objectiveType);
    if (state.objective.type === 'escort') {
      const [sx, sy] = CONFIG.campaign.playerStarts[0];
      let refTile = null;
      for (let r = 1; r <= 4 && !refTile; r++) {
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const x = sx + dx;
            const y = sy + dy;
            const t = getTile(grid, x, y);
            if (t && !t.blocked && !unitAt(state, x, y)) {
              refTile = { x, y };
              break;
            }
          }
        }
      }
      if (refTile) {
        const refugee = createUnit('npc1', 'refugee', refTile.x, refTile.y);
        refugee.npc = true;
        state.units.push(refugee);
        state.escort = refugee;
        let exit = null;
        let best = -1;
        for (let y = 0; y < grid.h; y++) {
          for (let x = 0; x < grid.w; x++) {
            const t = getTile(grid, x, y);
            if (!t || t.blocked) continue;
            if (x === refTile.x && y === refTile.y) continue;
            if (unitAt(state, x, y)) continue;
            const d = manhattan(refTile.x, refTile.y, x, y);
            if (d > best) {
              best = d;
              exit = { x, y };
            }
          }
        }
        if (exit) {
          state.objective = createObjective('escort', { exitX: exit.x, exitY: exit.y });
        }
      }
    }
  }
  if (easy) {
    state.easy = CONFIG.easy;
    for (const u of state.units) easeEnemy(state, u);
    if (state.escort) {
      state.escort.maxHp = Math.round(state.escort.maxHp * CONFIG.easy.escortHp);
      state.escort.hp = state.escort.maxHp;
    }
  }
  if (drain) {
    const kael = state.units.find((u) => u.charId === 'kael');
    state.units = state.units.filter((u) => u !== kael);
    state.drain = true;
    state.ally = { unit: kael, turn: 3 };
  }
  startPhase(state, 'player');
  return state;
}

export default { setupBattle };
