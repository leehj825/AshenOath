// 엘리트 적 수식어 스탯 배율 적용 (three/DOM 없음)

export const ELITES = {
  brute: { name: '난폭한', atkMult: 1.4 },
  tough: { name: '굳센', hpMult: 1.4, def: 1 },
  swift: { name: '날쌘', mov: 2 },
};

export function applyElite(unit, id) {
  const e = ELITES[id];
  if (!e) return unit;
  if (e.atkMult !== undefined) unit.atk = Math.round(unit.atk * e.atkMult);
  if (e.hpMult !== undefined) {
    unit.maxHp = Math.round(unit.maxHp * e.hpMult);
    unit.hp = unit.maxHp;
  }
  if (e.def !== undefined) unit.def = unit.def + e.def;
  if (e.mov !== undefined) unit.mov = unit.mov + e.mov;
  unit.elite = id;
  if (!unit.name.startsWith(e.name)) unit.name = `${e.name} ${unit.name}`;
  return unit;
}
