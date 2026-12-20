// 순수 전투 목표 로직: rout/survive/commander/escort 목표 생성·판정·설명 (three/DOM 없음)
import { aliveUnits } from './state.js';
import { getZone } from '../entities/zones.js';

export const OBJECTIVES = Object.freeze({
  rout: Object.freeze({ default: Object.freeze({}) }),
  survive: Object.freeze({ default: Object.freeze({ turns: 8 }) }),
  commander: Object.freeze({ default: Object.freeze({}) }),
  escort: Object.freeze({
    default: Object.freeze({ npcName: '피난민', npcHp: 20, exitX: 0, exitY: 0 }),
  }),
});

export function createObjective(type = 'rout', params = {}) {
  const def = OBJECTIVES[type];
  if (!def) throw new Error('unknown objective: ' + type);
  return Object.freeze({ type, ...def.default, ...params });
}

function findEscort(state, name) {
  if (state.escort) return state.escort;
  return state.units.find((u) => u.name === name) || null;
}

export function checkObjective(objective, state) {
  if (aliveUnits(state, 'player').length === 0) return 'lose';

  switch (objective.type) {
    case 'rout':
      return aliveUnits(state, 'enemy').length === 0 ? 'win' : null;

    case 'survive':
      return state.turn >= objective.turns ? 'win' : null;

    case 'commander': {
      const cmd = state.units.find(
        (u) => u.team === 'enemy' && u.commander && u.alive
      );
      return cmd ? null : 'win';
    }

    case 'escort': {
      const npc = findEscort(state, objective.npcName);
      if (!npc) return null;
      if (!npc.alive || npc.hp <= 0) return 'lose';
      return npc.x === objective.exitX && npc.y === objective.exitY ? 'win' : null;
    }

    default:
      return null;
  }
}

export function battleResult(state) {
  if (aliveUnits(state, 'player').length === 0) return 'enemy';
  if (aliveUnits(state, 'enemy').length === 0) return 'player';

  const objective = state.objective;
  if (!objective) return null;

  switch (objective.type) {
    case 'survive':
      return state.turn >= objective.turns ? 'player' : null;

    case 'commander': {
      const boss = getZone(state.zoneIndex).boss;
      const commanders = state.units.filter(
        (u) => u.team === 'enemy' && (u.commander || u.classId === boss)
      );
      if (commanders.length > 0 && commanders.every((u) => !u.alive)) return 'player';
      return null;
    }

    case 'escort': {
      const r = checkObjective(objective, state);
      if (r === 'win') return 'player';
      if (r === 'lose') return 'enemy';
      return null;
    }

    default:
      return null;
  }
}

export function describeObjective(objective) {
  switch (objective.type) {
    case 'survive':
      return objective.turns + '턴 동안 버텨라';
    case 'commander':
      return '적 지휘관을 처치하라';
    case 'escort':
      return (objective.npcName ?? '피난민') + '를 출구까지 호위하라';
    case 'rout':
    default:
      return '적을 모두 격파하라';
  }
}
