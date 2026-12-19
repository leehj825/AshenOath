// 순수 파티 유대: 유대 수치(0-100) 저장·계산·인접 유대 보너스 (three/DOM 없음)

function memberKey(x) {
  return x && x.id !== undefined ? String(x.id) : String(x);
}

function pairKey(a, b) {
  const ka = memberKey(a);
  const kb = memberKey(b);
  return ka < kb ? ka + '|' + kb : kb + '|' + ka;
}

export function getBond(bonds, a, b) {
  return bonds[pairKey(a, b)] || 0;
}

export function addBond(bonds, a, b, n) {
  const key = pairKey(a, b);
  const next = Math.max(0, Math.min(100, getBond(bonds, a, b) + n));
  bonds[key] = next;
  return next;
}

export function bondLevel(bonds, a, b) {
  return Math.min(3, Math.floor(getBond(bonds, a, b) / 25));
}

export function getBondBonus(bonds, unit, allies) {
  let best = 0;
  for (const ally of allies || []) {
    if (!ally || !ally.alive || ally.id === unit.id) continue;
    const dx = Math.abs((ally.x || 0) - (unit.x || 0));
    const dy = Math.abs((ally.y || 0) - (unit.y || 0));
    if (Math.max(dx, dy) > 1) continue;
    best = Math.max(best, bondLevel(bonds, unit, ally));
  }
  return { atk: best, def: best };
}

export default { getBond, addBond, bondLevel, getBondBonus };
