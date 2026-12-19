// 가라앉은 지하묘지 권역 대사 데이터: intro, 일반전투 2회, 오거 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '가라앉은 지하묘지.' },
  { speaker: '미라', text: '스승의 기록관을 찾았습니다.' },
  { speaker: '세렌', text: '잊힌 자들의 잠든 곳입니다.' },
]);

const preBattle = L([L([]), L([])]);

const postBattle = L([L([]), L([])]);

const bossIntro = L([
  { speaker: '내레이션', text: '수문 장교 오거가 일어섰다.' },
  { speaker: '알드릭', text: '지킴을 잊지 못한 놈이다.' },
]);

const bossDefeat = L([
  { speaker: '카엘', text: '서약이 먹는다는 걸 알고 있었다.' },
  { speaker: '보린', text: '세렌, 답해라.' },
]);

export const ZONE3 = Object.freeze({
  intro,
  preBattle,
  postBattle,
  bossIntro,
  bossDefeat,
});

export default ZONE3;
