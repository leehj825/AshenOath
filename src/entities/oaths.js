// 서약 데이터: 6종 서약의 스탯 변화/효과 (pure, no imports)

export const OATHS = {
  steadfast: {
    id: 'steadfast',
    name: '부동의 서약',
    desc: '이동은 느려지나 적 둘 이상 붙으면 피해를 30% 덜 입는다',
    delta: { mov: -1 },
  },
  lone: {
    id: 'lone',
    name: '고독의 서약',
    desc: '동료 없이 혼자일 때 공격이 강해지나 붙으면 약해진다',
    delta: {},
  },
  fury: {
    id: 'fury',
    name: '피의 서약',
    desc: '공격이 크게 오르되 방어는 무너진다',
    delta: { atk: 4, def: -3 },
  },
  ember: {
    id: 'ember',
    name: '불씨의 서약',
    desc: '마력이 오르나 체력이 깎인다',
    delta: { mag: 4, maxHp: -6 },
  },
  swift: {
    id: 'swift',
    name: '바람의 서약',
    desc: '이동이 빨라지되 방어는 떨어진다',
    delta: { mov: 1, def: -2 },
  },
  mercy: {
    id: 'mercy',
    name: '자비의 서약',
    desc: '마력과 내성이 오르나 공격은 약해진다',
    delta: { mag: 2, res: 3, atk: -3 },
  },
};

function isAdjacent(a, b) {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) <= 1;
}

export function applyOath(unit) {
  const o = OATHS[unit.oath];
  if (!o) return unit;
  const d = o.delta;
  for (const key of Object.keys(d)) {
    if (key === 'zoc') continue;
    unit[key] = (unit[key] ?? 0) + d[key];
  }
  unit.def = Math.max(0, unit.def);
  unit.res = Math.max(0, unit.res);
  unit.mag = Math.max(0, unit.mag);
  unit.atk = Math.max(1, unit.atk);
  unit.mov = Math.max(1, unit.mov);
  unit.maxHp = Math.max(1, unit.maxHp);
  if (unit.oath === 'steadfast') unit.zoc = true;
  unit.hp = unit.maxHp;
  return unit;
}

export function oathMult(state, attacker, target) {
  let mult = 1;
  if (attacker && attacker.oath === 'lone') {
    const hasAlly = state.units.some(
      (u) =>
        u.alive &&
        u !== attacker &&
        u.team === attacker.team &&
        isAdjacent(u, attacker)
    );
    mult *= hasAlly ? 0.85 : 1.25;
  }
  if (target && target.oath === 'steadfast') {
    const enemies = state.units.filter(
      (u) =>
        u.alive &&
        u !== target &&
        u.team !== target.team &&
        isAdjacent(u, target)
    ).length;
    if (enemies >= 2) mult *= 0.7;
  }
  return mult;
}
