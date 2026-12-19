// 잿들판 권역 대사 데이터: intro, 일반전투 2회, 오거 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '잿들판. 불탄 농가 사이로 잿빛이 내려앉았다.' },
  { speaker: '보린', text: '저 멀리, 피난민들이 모여 있다!' },
  { speaker: '세렌', text: '서약은, 약한 이를 두지 않습니다.' },
]);

const preBattle1 = L([]);
const preBattle2 = L([]);

const postBattle1 = L([]);
const postBattle2 = L([]);

const bossIntro = L([
  { speaker: '내레이션', text: '잿더미가 갈라지며, 거대한 오거가 나타났다.' },
  { speaker: '알드릭', text: '그는, 싸우고 싶지 않은 겁니다.' },
]);

const bossDefeat = L([
  { speaker: '오거', text: '...왕이시여...' },
  { speaker: '내레이션', text: '오거는 잿빛으로 녹으며, 왕의 이름을 불렀다.' },
]);

export const ZONE1 = Object.freeze({
  intro,
  preBattle: Object.freeze([preBattle1, preBattle2]),
  postBattle: Object.freeze([postBattle1, postBattle2]),
  bossIntro,
  bossDefeat,
});

export default ZONE1;
