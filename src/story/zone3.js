// 가라앉은 지하묘지 권역 대사 데이터: intro, 일반전투 2회, 수문 장교 오거 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '가라앉은 지하묘지. 물 위로 시신이 둥둥 떠다녔다.' },
  { speaker: '미라', text: '스-스승님 기록관이... 여기 있을 거예요!' },
  { speaker: '미라', text: '오르넬 스승님이, 여기 계실까요?' },
  { speaker: '카일런', text: '브란님의 방패를... 제가 들고 있어요.' },
  { speaker: '세렌', text: '잊힌 자들의 잠든 곳. 조심히 가요.' },
]);

const preBattle1 = L([
  { speaker: '내레이션', text: '물 속에 손이 닿았다. 시신이 몸을 일으켰다.' },
  { speaker: '카일런', text: '미라 씨, 겁나요. 근데... 도망은 안 갈래요.' },
  { speaker: '미라', text: '저-저도 무서워요. 근데 기록은... 봐야 해요!' },
]);

const preBattle2 = L([
  { speaker: '카일런', text: '스승님이라면... 어떻게 하셨을까요?' },
  { speaker: '카일런', text: '모르겠어요. 대신 제가 정할래요.' },
  { speaker: '내레이션', text: '어둠 속에서 무언가 발소리를 냈다.' },
]);

const postBattle1 = L([
  { speaker: '카일런', text: '저는 겁이 많고 너는 아는 게 많네요.' },
  { speaker: '미라', text: '에-에헤헤. 용기는... 카일런이 가르쳐 주세요.' },
  { speaker: '보린', text: '둘 다 잘됐네. 겁도 지식도 짝꿍이 필요해.' },
]);

const postBattle2 = L([
  { speaker: '내레이션', text: '물속에서 빛이 번졌다. 오르넬의 모습이 떠올랐다.' },
  { speaker: '오르넬', text: '미라. 불꽃은 기억을 먹는다.' },
  { speaker: '오르넬', text: '기록보다, 사람을 먼저 보아라.' },
  { speaker: '내레이션', text: '빛이 가라앉았다. 오르넬은 사라졌다.' },
]);

const bossIntro = L([
  { speaker: '내레이션', text: '수문 장교 오거가 물 위로 일어섰다.' },
  { speaker: '오거', text: '지키는 자는... 물에 빠져도 지킨다.' },
  { speaker: '카일런', text: '지킴을 잊지 못한... 잠 못 든 분이에요.' },
]);

const bossDefeat = L([
  { speaker: '카엘', text: '...지켰네. 근데 나는 이제... 쉬고 싶어.' },
  { speaker: '카엘', text: '끝나면... 나는 따로 갈 거야.' },
  { speaker: '카일런', text: '카엘... 그래도 여기까지 고마워요.' },
  { speaker: '보린', text: '길은 달라도, 마음은 같은 거지.' },
]);

export const ZONE3 = Object.freeze({
  intro,
  preBattle: Object.freeze([preBattle1, preBattle2]),
  postBattle: Object.freeze([postBattle1, postBattle2]),
  bossIntro,
  bossDefeat,
});

export default ZONE3;
