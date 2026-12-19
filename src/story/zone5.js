// 잿빛 왕좌 권역 대사 데이터: intro, 일반전투 2회, 각자의 잃은 기억, 하이른 보스, 선택 클라이맥스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '잿빛 왕좌.' },
  { speaker: '알드릭', text: '누이의 얼굴은 기억에 없습니다.' },
  { speaker: '카엘', text: '뭘 잃었는지 모른다. 아마 자유로운 거다.' },
]);

const preBattle = L([L([]), L([])]);

const postBattle = L([L([]), L([])]);

const bossIntro = L([
  { speaker: '하이른', text: '천 년을 이 불꽃을 지켰다.' },
  { speaker: '하이른', text: '그들의 기억을 태워 안개 속에 두었지.' },
]);

const bossDefeat = L([
  { speaker: '하이른', text: '지쳤다. 하지만 잘했다.' },
  { speaker: '세렌', text: '선택의 시간입니다.' },
]);

export const ZONE5 = Object.freeze({
  intro,
  preBattle,
  postBattle,
  bossIntro,
  bossDefeat,
});

export default ZONE5;
