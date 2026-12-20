// 적 턴 공격 의도 계산: 살아있는 적이 다음 턴에 공격할 대상 예측 (three/DOM 없음)
import { decideAction } from '../entities/enemyAI.js';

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
    const result = decideAction(state, unit);
    unit.moved = moved;
    unit.acted = acted;
    if (result && result.attack) out.push({ enemyId: unit.id, targetId: result.attack.id });
  }
  state.rng = savedRng;
  return out;
}
