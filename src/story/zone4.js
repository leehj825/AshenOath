// 불씨 요새 권역 대사 데이터: intro, 일반전투 2회, 보린 대장간, 카스파르 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '불씨 요새. 잿더미 속에 대장간의 문이 있었다.' },
  { speaker: '보린', text: '내 첫 망치는 저 모루에서 쥐었지.' },
  { speaker: '보린', text: '그런데... 다 타버렸구만.' },
  { speaker: '카일런', text: '보린 씨. 그래도 여긴, 보린 씨의 자취가 있어요.' },
  { speaker: '미라', text: '모-모루가... 아직 서 있어요. 불씨가 남아 있어요!' },
]);

const preBattle1 = L([
  { speaker: '내레이션', text: '잿더미에서 검은 그림자가 일어섰다.' },
  { speaker: '보린', text: '이 땅에서 싸우는 건... 낯설지 않아.' },
  { speaker: '카일런', text: '보린 씨, 조심해요. 저도 옆에서 지킬게요.' },
]);

const preBattle2 = L([
  { speaker: '내레이션', text: '요새 깊숙한 곳에서 쇳소리가 울렸다.' },
  { speaker: '카일런', text: '스승님이라면... 어떻게 하셨을까요?' },
  { speaker: '카일런', text: '이번엔 제가 정할게요.' },
  { speaker: '미라', text: '네-네! 카일런이 정한 거예요!' },
]);

const postBattle1 = L([
  { speaker: '보린', text: '어라, 어깨에 힘이 들어가네. 좋네.' },
  { speaker: '보린', text: '망치 든 놈이... 겁먹은 아이를 지키네.' },
  { speaker: '카일런', text: '보린 씨, 고향이 이렇게 됐는데... 괜찮아요?' },
  { speaker: '보린', text: '괜찮아. 다시 세우면 되니까.' },
]);

const postBattle2 = L([
  { speaker: '내레이션', text: '모루 아래에서 오래된 칼집이 나왔다.' },
  { speaker: '보린', text: '이 칼집... 기사단용이네. 브란 놈이 썼던 거?' },
  { speaker: '카일런', text: '브란님의 것이... 여기 있었어요?' },
  { speaker: '미라', text: '기록... 기록에 없는, 따뜻한 기억이에요.' },
]);

const bossIntro = L([
  { speaker: '내레이션', text: '잿빛 기사 카스파르가 불씨 앞에 서 있었다.' },
  { speaker: '카일런', text: '그 갑옷... 브란님의 문장이 새겨 있어요!' },
  { speaker: '카스파르', text: '아, 그래. 나는 브란의 옛 대장일세.' },
  { speaker: '카스파르', text: '아이야, 네가 브란의 방패를 들고 있구나.' },
]);

const bossDefeat = L([
  { speaker: '카스파르', text: '잘 싸웠다. 고맙다, 아이야.' },
  { speaker: '카스파르', text: '브란에게 전해주게. 자랑스러웠다고.' },
  { speaker: '카일런', text: '네... 브란님께, 꼭 전할게요.' },
  { speaker: '보린', text: '좋은 놈이었지. 그 말이 그놈에겐 큰 거야.' },
]);

export const ZONE4 = Object.freeze({
  intro,
  preBattle: Object.freeze([preBattle1, preBattle2]),
  postBattle: Object.freeze([postBattle1, postBattle2]),
  bossIntro,
  bossDefeat,
});

export default ZONE4;
