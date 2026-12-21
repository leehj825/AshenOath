// 상처(스카): 전투 후 영구 스탯 변경 & 회복 페널티 (three/DOM 없음)

export const SCARS = {
  burn: { name: '화상', desc: '치료량 감소', deltas: { res: 3 } },
  blade: { name: '창상', desc: '방어력·체력 저하', deltas: { def: 2, maxHp: -4 } },
  deathdoor: { name: '사상', desc: '공격력↑·저항력↓', deltas: { atk: 2, res: -2 } },
};

export function applyScars(unit) {
  const scars = unit.scars ?? [];
  if (!scars.length) return;
  for (const id of scars) {
    const d = SCARS[id]?.deltas;
    if (!d) continue;
    if (d.atk !== undefined) unit.atk = Math.max(1, unit.atk + d.atk);
    if (d.def !== undefined) unit.def = Math.max(0, unit.def + d.def);
    if (d.res !== undefined) unit.res = Math.max(0, unit.res + d.res);
    if (d.maxHp !== undefined) unit.maxHp = Math.max(1, unit.maxHp + d.maxHp);
  }
  unit.hp = unit.maxHp;
}

export function healMult(unit) {
  return (unit.scars ?? []).includes('burn') ? 0.75 : 1;
}

export function awardScars(state) {
  state.news ??= [];
  state.log ??= [];
  const added = [];
  for (const u of state.units) {
    if (u.team !== 'player' || u.npc) continue;
    const scars = u.scars ?? (u.scars = []);
    let id = null;
    if (!u.alive || u.hp <= 0) id = 'deathdoor';
    else if (u.hp <= u.maxHp * 0.25) id = u.lastHit === 'fire' ? 'burn' : 'blade';
    if (!id || scars.includes(id) || scars.length >= 2) continue;
    scars.push(id);
    const line = `${u.name}: ${SCARS[id].name}`;
    added.push(line);
    state.news.push(line);
    state.log.push(line);
  }
  return added;
}
