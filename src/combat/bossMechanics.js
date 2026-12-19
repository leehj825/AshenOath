// 보스 전용 적 턴 개시 메커닉: 오거 분노 / 잿빛 기사 방호 / 잿빛 군주 회복·가드 소환 (순수)
import CONFIG from '../config.js';
import { createUnit, unitAt } from '../core/state.js';
import { getTile } from '../map/grid.js';

function event(message) {
  return { kind: 'boss', message };
}

function clearKnightBuffs(state) {
  for (const u of state.units) {
    if (u.team === 'enemy' && u._knightDef) {
      u.def -= u._knightDef;
      u._knightDef = 0;
    }
  }
}

function runOgre(state, u, out) {
  const c = CONFIG.boss.ogre;
  if (u.enraged || u.maxHp <= 0) return;
  if (u.hp / u.maxHp < c.enrageThreshold) {
    u.atk = Math.round(u.atk * c.atkMult);
    u.mov += c.movBonus;
    u.enraged = true;
    out.push(event(`${u.name}이(가) 분노했다!`));
  }
}

function runAshKnight(state, u, out) {
  const c = CONFIG.boss.ashKnight;
  if (state.turn % c.everyTurns === 0) {
    u.def += c.defBonus;
    u._knightDef = c.defBonus;
    out.push(event(`${u.name}이(가) 방호에 들어갔다.`));
  }
}

function freeSpawn(state, rng) {
  const free = state.spawns.filter((s) => {
    const t = getTile(state.grid, s.x, s.y);
    return !!t && !t.blocked && !unitAt(state, s.x, s.y);
  });
  if (free.length === 0) return null;
  return free[Math.floor(rng() * free.length)];
}

function summonGuard(state, u, out, c) {
  const rng = state.rng ?? Math.random;
  const spot = freeSpawn(state, rng);
  if (!spot) return;
  const classId = c.guardClassId ?? 'goblin';
  const unit = createUnit('g' + state.reinforced, classId, spot.x, spot.y);
  state.units.push(unit);
  state.reinforced += 1;
  out.push(event(`${u.name}이(가) ${unit.name}을(를) 소환했다.`));
}

function runAshLord(state, u, out) {
  const c = CONFIG.boss.ashLord;
  u._lordHeals ??= c.thresholds.map(() => false);
  const ratio = u.hp / u.maxHp;
  c.thresholds.forEach((t, i) => {
    if (!u._lordHeals[i] && ratio < t) {
      u._lordHeals[i] = true;
      u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * c.recoverRatio));
      out.push(event(`${u.name}이(가) 재의 힘을 흡수했다.`));
      summonGuard(state, u, out, c);
    }
  });
}

export function onEnemyPhaseStart(state) {
  clearKnightBuffs(state);
  const out = [];
  for (const u of state.units) {
    if (u.team !== 'enemy' || !u.alive) continue;
    if (u.classId === 'ogre') runOgre(state, u, out);
    else if (u.classId === 'ash_knight') runAshKnight(state, u, out);
    else if (u.classId === 'ash_lord') runAshLord(state, u, out);
  }
  return out;
}
