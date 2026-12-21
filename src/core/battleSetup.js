// 전투 초기화: 캠페인/무한 노드 -> 배치·유닛·상태 생성 (순수)

import { CONFIG } from '../config.js';
import { createState, createUnit, scaleUnit, unitAt } from './state.js';
import { getTile, manhattan } from '../map/grid.js';
import { startPhase } from './turnManager.js';
import { generateMap } from '../map/mapgen.js';
import { buildEncounter, buildEndlessEncounter } from './encounter.js';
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

const PLAYER_CLASSES = ['warrior', 'dwarf', 'archer', 'mage', 'cleric', 'rogue'];

function pickObjective(zoneIndex, nodeIndex, nodeType) {
  if (nodeType === 'boss') return 'commander';
  if (zoneIndex === 0 && nodeIndex === 1) return 'survive';
  if (zoneIndex === 1 && nodeIndex === 0) return 'escort';
  if (zoneIndex === 2 && nodeIndex === 1) return 'commander';
  return 'rout';
}

export function setupBattle(campaign, rng, seed) {
  let zoneIndex;
  let enc;
  let curse = null;
  if (campaign.endless) {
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

  const players = PLAYER_CLASSES.map((classId, i) => {
    const start = CONFIG.campaign.playerStarts[i];
    return createUnit('p' + (i + 1), classId, start[0], start[1]);
  });

  const enemies = enc.enemies.map((e) =>
    scaleUnit(createUnit(e.id, e.classId, e.x, e.y), enc.scale)
  );

  const state = createState(grid, [...players, ...enemies], {
    spawns: CONFIG.campaign.spawns.map(([x, y]) => ({ x, y })),
    rng,
  });
  state.zoneIndex = zoneIndex;
  state.bonds = campaign.bonds || {};
  applyRoster(state.units, campaign.roster);
  for (const u of state.units) {
    if (u.team === 'player') {
      applyOath(u);
      applyScars(u);
      u.baseAtk = u.atk;
      u.baseDef = u.def;
    }
  }
  if (campaign.endless || zoneIndex >= 1) {
    const bossId = getZone(zoneIndex).boss;
    const nonBoss = shuffle(
      rng,
      state.units.filter((u) => u.team === 'enemy' && u.classId !== bossId)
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
  if (campaign.endless) {
    state.objective = createObjective('rout');
  } else {
    const node = getCurrentNode(campaign);
    state.objective = createObjective(pickObjective(node.zoneIndex, node.nodeIndex, node.nodeType));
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
  startPhase(state, 'player');
  return state;
}

export default { setupBattle };
