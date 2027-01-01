// 적 턴 시퀀스 실행기: 타이머 기반 순차 행동 (three/DOM 없음, 렌더 측 헬퍼)
import { decideAction, decideCast, trySummon } from '../entities/enemyAI.js';
import { moveUnit, attackUnit, waitUnit } from '../combat/actions.js';
import { useSkill } from '../combat/skills.js';
import { endPhase, checkWinner } from './turnManager.js';
import { getSettings } from '../ui/settings.js';

export function runEnemyPhase(state, { delay = 350, onStep, onDone, getDelay, isBusy } = {}) {
  const eff = getSettings().fastEnemyPhase ? delay / 2 : delay;
  const units = state.units.filter((u) => u.alive && u.team === 'enemy' && !u.acted);
  let i = 0;
  let timer = null;
  let cancelled = false;

  function cancel() {
    cancelled = true;
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function tick() {
    if (cancelled) return;
    // 앞 행동의 공격·쓰러짐 동작이 끝나기 전에는 다음 적이 움직이지 않는다
    if (isBusy?.()) {
      timer = setTimeout(tick, 50);
      return;
    }
    if (state.winner) {
      onDone?.();
      return;
    }
    if (i >= units.length) {
      for (const u of state.units.slice()) {
        trySummon(state, u);
      }
      endPhase(state);
      onDone?.();
      return;
    }
    const u = units[i];
    i += 1;
    if (!u.alive) {
      timer = setTimeout(tick, delay);
      return;
    }
    const c = decideCast(state, u);
    let d = null;
    let damage;
    if (c) {
      useSkill(state, u, c.skillId, c.tx, c.ty);
    } else {
      d = decideAction(state, u);
      if (d.moveTo) moveUnit(state, u, d.moveTo.x, d.moveTo.y);
      if (d.attack) {
        const r = attackUnit(state, u, d.attack);
        damage = r.damage;
      }
    }
    waitUnit(u);
    checkWinner(state);
    onStep?.(u, { cast: c, moveTo: d ? d.moveTo : null, attack: d ? d.attack : null, damage });
    if (state.winner) {
      onDone?.();
      return;
    }
    timer = setTimeout(tick, eff + (getDelay?.() ?? 0));
  }

  timer = setTimeout(tick, delay);
  return { cancel };
}
