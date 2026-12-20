// 순수 기억 태우기(번): 파티 6인의 3개씩 기억 이름과 태우기 판정/효과 (three/DOM 없음)
import { manhattan } from '../map/grid.js';

export const MEMORIES = {
  p1: ['첫 승리의 밤', '동료의 웃음', '서약의 무게'],
  p2: ['아빠의 지팡이', '굴 속의 빛', '조국의 돌'],
  p3: ['바람의 사냥', '잃은 화살통', '달빛 목표'],
  p4: ['서재의 새벽', '실패한 마법', '선생의 말'],
  p5: ['치유한 아이', '기도의 밤', '사도복'],
  p6: ['탈출의 밤', '도망친 죄', '그림자'],
};

export function canBurn(unit) {
  return (
    unit.team === 'player' &&
    unit.alive &&
    !unit.acted &&
    !unit.burnUsed &&
    (unit.burned ?? 0) < 3
  );
}

export function burnMemory(state, unit) {
  if (!canBurn(unit)) return { ok: false };
  const dmg = 10 + unit.level;
  let victims = 0;
  for (const u of state.units) {
    if (!u.alive || u.team !== 'enemy') continue;
    if (manhattan(unit.x, unit.y, u.x, u.y) > 3) continue;
    u.hp = Math.max(0, u.hp - dmg);
    if (u.hp <= 0) {
      u.alive = false;
      u.chant = null;
    }
    victims++;
  }
  unit.burned = (unit.burned ?? 0) + 1;
  unit.burnUsed = true;
  unit.acted = true;
  unit.maxHp -= 3;
  unit.hp = Math.min(unit.hp, unit.maxHp);
  state.log.push(
    `${unit.name}: '${MEMORIES[unit.id]?.[unit.burned - 1] ?? '기억'}'을(를) 태웠다`,
  );
  return { ok: true, victims };
}
