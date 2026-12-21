// 인물 고유 특성 데이터 + 적용 로직 (M17): 순수 데이터, import 없음
import { CHARACTERS } from './characters.js';

export const TRAITS = Object.freeze({
  heir: { id: 'heir', name: '계승자', desc: '직업 합성을 2번까지 할 수 있다' },
  tough: { id: 'tough', name: '버티기', desc: '맞을수록 방어가 오른다' },
  mercy: { id: 'mercy', name: '자비', desc: '치유량이 늘어난다' },
  terrain: { id: 'terrain', name: '지형 숙련', desc: '지형 피해를 받지 않는다' },
  plunder: { id: 'plunder', name: '약탈', desc: '전리품 보너스를 얻는다' },
  chantRange: { id: 'chantRange', name: '영창 확장', desc: '영창 범위가 늘어난다' },
});

export function applyTrait(unit) {
  if (!unit.charId) return;
  unit.trait = CHARACTERS[unit.charId].traitId;
  unit.fusionMax = unit.trait === 'heir' ? 2 : 1;
  unit.fusions ??= 0;
}
