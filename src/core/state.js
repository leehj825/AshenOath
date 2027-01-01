// 전역 게임 상태: 유닛/상태 생성, 유닛 조회 (three/DOM 없음)
import { getClass } from '../entities/classes.js';
import { CONFIG } from '../config.js';

export function createUnit(id, classId, x, y, name) {
  const cls = getClass(classId);
  if (!cls) throw new Error('unknown class ' + classId);
  return {
    id,
    name: name ?? cls.name,
    classId,
    team: cls.team,
    x,
    y,
    hp: cls.maxHp,
    maxHp: cls.maxHp,
    mp: cls.maxMp,
    maxMp: cls.maxMp,
    atk: cls.atk,
    def: cls.def,
    mag: cls.mag,
    res: cls.res,
    mov: cls.mov,
    jump: cls.jump,
    rangeMin: cls.rangeMin,
    rangeMax: cls.rangeMax,
    zoc: cls.zoc,
    skills: [...(cls.skills ?? [])],
    acted: false,
    moved: false,
    chant: null,
    alive: true,
    level: 1,
    exp: 0,
  };
}

export function createState(grid, units, opts = {}) {
  return {
    grid,
    units,
    turn: 1,
    phase: 'player',
    winner: null,
    log: [],
    events: [],
    torch: CONFIG.torch.max,
    spawns: opts.spawns ?? [],
    reinforced: 0,
    campsLeft: CONFIG.camp.perBattle,
    rng: opts.rng ?? Math.random,
  };
}

export function unitAt(state, x, y) {
  for (const u of state.units) {
    if (u.alive && u.x === x && u.y === y) return u;
  }
  return null;
}

export function aliveUnits(state, team) {
  return state.units.filter((u) => u.alive && (team === undefined || u.team === team));
}

// 쉬운 모드 적 약화. 증원·소환처럼 전투 중에 생기는 적에도 쓴다.
export function easeEnemy(state, unit) {
  if (!state.easy || unit.team !== 'enemy') return unit;
  unit.maxHp = Math.max(1, Math.round(unit.maxHp * state.easy.enemyHp));
  unit.hp = Math.min(unit.hp, unit.maxHp);
  unit.atk = Math.max(1, Math.round(unit.atk * state.easy.enemyAtk));
  unit.mag = Math.round(unit.mag * state.easy.enemyAtk);
  unit.def = Math.round(unit.def * state.easy.enemyDef);
  return unit;
}

export function scaleUnit(unit, scale) {
  unit.maxHp = Math.round(unit.maxHp * scale);
  unit.atk = Math.round(unit.atk * scale);
  unit.hp = unit.maxHp;
  return unit;
}
