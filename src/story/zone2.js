// 가시숲 권역 대사 데이터: intro, 일반전투 2회, 오거 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '가시숲. 짙은 안개가 나뭇가지를 삼켰다.' },
  { speaker: '리라', text: '...껍데기만 남았다. 내 마을이.' },
  { speaker: '세렌', text: '그것은, 잊힌 것의 안개입니다.' },
]);

const preBattle1 = L([]);
const preBattle2 = L([]);

const postBattle1 = L([]);
const postBattle2 = L([]);

const bossIntro = L([
  { speaker: '내레이션', text: '숲의 뿌리가 갈라지며, 거대한 오거가 일어섰다.' },
  { speaker: '알드릭', text: '그는, 지키고 싶었던 겁니다.' },
]);

const bossDefeat = L([
  { speaker: '오거', text: '...숲이여...' },
  { speaker: '내레이션', text: '오거는 잿빛으로 녹으며, 숲의 이름을 불렀다.' },
]);

export const ZONE2 = Object.freeze({
  intro,
  preBattle: Object.freeze([preBattle1, preBattle2]),
  postBattle: Object.freeze([postBattle1, postBattle2]),
  bossIntro,
  bossDefeat,
});

export default ZONE2;
