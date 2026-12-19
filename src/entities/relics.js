// 기억 조각(유물) 데이터 — 순수, three/DOM 무관. 20개 유물과 무작위 선택기.

function makeRelic(id, name, desc, effect) {
  return Object.freeze({ id, name, desc, effect });
}

// effect: 스탯 보정 객체 { atk, def, mag, res, mov } (양의 값만)
export const RELICS = Object.freeze([
  makeRelic('r01', '용사의 손찌검', '전사의 투혼을 새긴 손찌검. 공격이 강해진다', { atk: 3 }),
  makeRelic('r02', '무쇠 흉배', '무쇠로 만든 흉배. 방어가 견고해진다', { def: 3 }),
  makeRelic('r03', '마법사의 부적', '마나를 응축한 부적. 마력이 상승한다', { mag: 3 }),
  makeRelic('r04', '위저드의 눈동자', '마법 저항을 담은 보석. 마법 저항이 올라간다', { res: 3 }),
  makeRelic('r05', '등산 신발', '가벼운 등산 신발. 이동거리가 늘어난다', { mov: 1 }),
  makeRelic('r06', '전사의 반지', '전투의 기억이 담긴 반지. 공격과 방어가 강해진다', { atk: 2, def: 2 }),
  makeRelic('r07', '술사의 반지', '영창을 돕는 반지. 마력과 마법 저항이 오른다', { mag: 2, res: 2 }),
  makeRelic('r08', '기사의 문양', '기사의 긍지를 새긴 문양. 공격이 크게 강해진다', { atk: 5 }),
  makeRelic('r09', '수호의 방패', '수호의 영혼이 깃든 방패. 방어와 마법 저항이 오른다', { def: 2, res: 2 }),
  makeRelic('r10', '풍운의 깃', '바람을 부르는 깃. 이동거리가 크게 늘어난다', { mov: 2 }),
  makeRelic('r11', '치유의 부적', '회복의 기운을 머금은 부적. 마력과 마법 저항이 오른다', { mag: 2, res: 1 }),
  makeRelic('r12', '무자(矛)', '장군의 무자. 공격이 크게 강해진다', { atk: 4 }),
  makeRelic('r13', '용병의 투구', '용병의 투구. 방어와 이동거리가 늘어난다', { def: 2, mov: 1 }),
  makeRelic('r14', '예언자의 결계', '예언자의 결계. 마법 저항이 크게 오른다', { res: 5 }),
  makeRelic('r15', '마나결정', '마나를 응축한 결정. 마력이 크게 상승한다', { mag: 5 }),
  makeRelic('r16', '전사의 부적', '전투의 영혼을 담은 부적. 공격과 이동거리가 늘어난다', { atk: 2, mov: 1 }),
  makeRelic('r17', '고대의 갑옷', '고대의 갑옷. 방어와 마법 저항이 크게 오른다', { def: 3, res: 2 }),
  makeRelic('r18', '무의 검', '무예의 비결이 새겨진 검. 공격과 마력이 오른다', { atk: 2, mag: 2 }),
  makeRelic('r19', '생명의 반지', '생명의 기운이 깃든 반지. 방어와 마법이 강해진다', { def: 1, mag: 2 }),
  makeRelic('r20', '영혼의 결정체', '영혼이 응축된 결정체. 마력과 마법 저항이 크게 오른다', { mag: 3, res: 3 }),
]);

export function getRelic(id) {
  return RELICS.find((r) => r.id === id);
}

const STAT_KEYS = ['atk', 'def', 'mag', 'res', 'mov'];

// 파티 유닛에게 스탯 보정 적용, 나머지 효과는 state.modifiers 플래그로 설정.
export function applyRelics(state, relicIds = []) {
  if (!state.modifiers) state.modifiers = {};
  const players = state.units.filter((u) => u.team === 'player');
  for (const id of relicIds) {
    const relic = getRelic(id);
    if (!relic) continue;
    const eff = relic.effect || {};
    for (const key of STAT_KEYS) {
      if (eff[key]) for (const u of players) u[key] = (u[key] || 0) + eff[key];
    }
    for (const key of Object.keys(eff)) {
      if (!STAT_KEYS.includes(key)) {
        const v = eff[key];
        state.modifiers[key] = v === true ? 1 : (state.modifiers[key] || 0) + v;
      }
    }
  }
  return state;
}

// owned(소유 id 배열)를 제외한 유물 id를 무작위로 n개(기본 3) 반환.
export function rollRelicChoices(rng, owned = [], n = 3) {
  const ownedSet = new Set(owned);
  const pool = RELICS.filter((r) => !ownedSet.has(r.id)).map((r) => r.id);
  const shuffled = pool.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }
  return shuffled.slice(0, Math.min(n, shuffled.length));
}

export default RELICS;
