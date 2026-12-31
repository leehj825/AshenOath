// 적 턴 공격 의도 계산: 살아있는 적이 다음 턴에 공격할 대상 예측 (three/DOM 없음)
import { decideAction, decideCast } from '../entities/enemyAI.js';
import { getSkill } from '../entities/skills.js';
import { getChantZones } from './chantZones.js';
import { getAttackTargets } from '../combat/actions.js';

function chantVictim(state, caster) {
  for (const zone of getChantZones(state)) {
    if (zone.casterId !== caster.id) continue;
    const unit = state.units.find((u) => u.alive && u.team !== 'enemy' && u.x === zone.x && u.y === zone.y);
    if (unit) return unit;
  }
  return null;
}

function isInterruptible(state, caster) {
  for (const player of state.units) {
    if (!player.alive || player.team === 'enemy') continue;
    const acted = player.acted;
    player.acted = false;
    const reachable = getAttackTargets(state, player).some((u) => u.id === caster.id);
    player.acted = acted;
    if (reachable) return true;
  }
  return false;
}

function intentFor(state, unit) {
  if (unit.chant) {
    const victim = chantVictim(state, unit);
    if (victim) {
      return {
        enemyId: unit.id,
        targetId: victim.id,
        kind: 'chant',
        skillId: unit.chant.skillId,
        tx: unit.chant.tx,
        ty: unit.chant.ty,
        interruptible: isInterruptible(state, unit),
      };
    }
    return null;
  }
  const cast = decideCast(state, unit);
  if (cast && getSkill(cast.skillId)?.chant) {
    const target = state.units.find((u) => u.alive && u.team !== 'enemy' && u.x === cast.tx && u.y === cast.ty);
    if (target) {
      return {
        enemyId: unit.id,
        targetId: target.id,
        kind: 'cast',
        skillId: cast.skillId,
        tx: cast.tx,
        ty: cast.ty,
        interruptible: false,
      };
    }
    return null;
  }
  const result = decideAction(state, unit);
  if (result && result.attack) return { enemyId: unit.id, targetId: result.attack.id };
  return null;
}

export function getIntents(state) {
  const out = [];
  const savedRng = state.rng;
  state.rng = () => 0.5;
  for (const unit of state.units) {
    if (unit.team !== 'enemy' || !unit.alive) continue;
    const moved = unit.moved;
    const acted = unit.acted;
    unit.moved = false;
    unit.acted = false;
    const intent = intentFor(state, unit);
    unit.moved = moved;
    unit.acted = acted;
    if (intent) out.push(intent);
  }
  state.rng = savedRng;
  return out;
}
