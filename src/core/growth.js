// 경험치 누적 및 레벨업 처리 (three/DOM 없음)
import { CONFIG } from '../config.js';

export function grantExp(unit, amount) {
  if (unit.npc) return 0;
  const g = CONFIG.growth;
  unit.exp = (unit.exp ?? 0) + amount;
  let gained = 0;
  while (unit.level < g.maxLevel && unit.exp >= g.base) {
    unit.exp -= g.base;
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
