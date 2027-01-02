// 경험치 누적 및 레벨업 처리 (three/DOM 없음)
import { CONFIG } from '../config.js';

export function expToNext(level) {
  return CONFIG.growth.base + CONFIG.growth.step * (level - 1);
}

export function grantExp(unit, amount) {
  if (unit.npc) return 0;
  const g = CONFIG.growth;
  // 자유 전투: 약한 적으로는 천천히 오른다 (foeLevel은 전투 배치 때 정한다)
  const weak = unit.foeLevel != null && unit.level > unit.foeLevel + g.overLevel;
  unit.exp = (unit.exp ?? 0) + (weak ? Math.round(amount * g.overLevelRate) : amount);
  let gained = 0;
  while (unit.level < g.maxLevel && unit.exp >= expToNext(unit.level)) {
    unit.exp -= expToNext(unit.level);
    unit.level += 1;
    gained += 1;
    unit.maxHp += g.gains.maxHp;
    unit.hp += g.gains.maxHp;
    unit.atk += g.gains.atk;
    unit.def += g.gains.def;
    unit.mp += g.gains.mp;
    unit.maxMp += g.gains.mp;
    if (unit.mag > 0) unit.mag += 1;
    if (unit.level === 5) unit.mov += g.gains.mov;
  }
  return gained;
}
