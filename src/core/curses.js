// 무한 회랑의 저주 — 순수, three/DOM 무관. 매 5번째 깊이마다 발동.
import { pick } from './rng.js';

function makeCurse(id, name, desc, flag) {
  return Object.freeze({ id, name, desc, flag });
}

// flag는 state.modifiers의 일부(부편)로, 발동 시 병합된다.
export const CURSES = Object.freeze([
  makeCurse('c01', '잿불의 저주', '횃불이 두 배 속도로 꺼진다', { torchDecay: 1 }),
  makeCurse('c02', '식어가는 등불', '불씨가 두 배로 식어 시야가 좁아진다', { torchDecay: 1 }),
  makeCurse('c03', '잿빛의 잠', '짙은 안개 속에서 야영할 수 없다', { noCamp: true }),
  makeCurse('c04', '깨지 않는 밤', '더 이상 불씨를 비추며 쉴 수 없다', { noCamp: true }),
  makeCurse('c05', '잊혀진 상처', '매 턴마다 HP가 하나씩 잃는다', { hpDrain: 1 }),
  makeCurse('c06', '마모한 육신', '매 턴마다 HP가 하나씩 깎인다', { hpDrain: 1 }),
  makeCurse('c07', '짙은 재안개', '주변 시야가 두 칸 줄어든다', { sightPenalty: 2 }),
  makeCurse('c08', '흐려진 기억', '주변이 두 칸 뒤덮여 보인다', { sightPenalty: 2 }),
]);

// depth가 5의 배수(5 이상)일 때 무작위 저주를, 그 외에는 null 반환.
export function pickCurse(rng, depth) {
  if (depth < 5 || depth % 5 !== 0) return null;
  return pick(rng, CURSES);
}

export default { CURSES, pickCurse };
