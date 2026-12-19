// 불씨 요새 권역 대사 데이터: intro, 일반전투 2회, 세렌 고백, 보린 대장간, 카스파르 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '보린', text: '여기가 내 대장간이다.' },
  { speaker: '세렌', text: '옛 불의 기운이 남았습니다.' },
  { speaker: '알드릭', text: '보린, 네 고향이십니다.' },
]);

const preBattle = L([L([]), L([])]);

const postBattle = L([L([]), L([])]);

const bossIntro = L([
  { speaker: '내레이션', text: '잿빛 기사 카스파르가 서 있었다.' },
  { speaker: '알드릭', text: '선생님, 저는 못 돌아갑니다.' },
]);

const bossDefeat = L([
  { speaker: '카스파르', text: '불꽃은 우리를 데우려 한 거짓뿐이었다.' },
  { speaker: '카스파르', text: '왕을 찾아라, 아이야.' },
]);

export const ZONE4 = Object.freeze({
  intro,
  preBattle,
  postBattle,
  bossIntro,
  bossDefeat,
});

export default ZONE4;
