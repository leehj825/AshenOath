// 잿빛 왕좌 권역 대사 데이터: intro, 일반전투 2회, 잃은 기억, 하이른 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '잿빛 왕좌. 불꽃이 천 년을 지켜온 곳이었다.' },
  { speaker: '카일런', text: '여기까지 왔어요. 이제... 끝낼 시간이네요.' },
  { speaker: '보린', text: '카일런. 고생 많았다. 옆에 있겠다.' },
  { speaker: '미라', text: '저-저도 있어요. 기록... 지켜낼 거예요!' },
]);

const preBattle1 = L([
  { speaker: '내레이션', text: '왕좌 앞의 복도에서 불꽃 병사가 일어섰다.' },
  { speaker: '미라', text: '이-이건... 기록에 없던 불꽃이에요!' },
  { speaker: '카일런', text: '아직 무섭지만, 이제 발이 먼저 나가요.' },
]);

const preBattle2 = L([
  { speaker: '보린', text: '왕좌라... 무겁네. 근데 뒤에 네 놈들이 있잖아.' },
  { speaker: '카일런', text: '맞아요. 다 같이 온 거예요. 혼자가 아니에요.' },
  { speaker: '내레이션', text: '왕좌 문이 천천히 열렸다.' },
]);

const postBattle1 = L([
  { speaker: '카일런', text: '제 기억... 한 자리가 비어 있어요.' },
  { speaker: '카일런', text: '누구의 얼굴인지... 모르겠는데, 아파요.' },
  { speaker: '미라', text: '에-에헤헤. 제가 기록해 둘게요. 잊지 않게!' },
]);

const postBattle2 = L([
  { speaker: '보린', text: '내가 젊었을 땐, 망치를 든 게 자랑이었지.' },
  { speaker: '보린', text: '이제 자랑은... 네놈들 옆에 있다는 거야.' },
  { speaker: '카일런', text: '저도... 옆에 있는 게 자랑스러워요.' },
]);

const bossIntro = L([
  { speaker: '내레이션', text: '하이른이 왕좌 앞에 서 있었다. 지친 얼굴이었다.' },
  { speaker: '하이른', text: '천 년을 이 불꽃을 지켰다.' },
  { speaker: '하이른', text: '나도... 한때 이름을 버린 자였지.' },
  { speaker: '카일런', text: '이름을 버리면... 기억이 비워지나요?' },
  { speaker: '하이른', text: '그래. 그 빈자리... 아픈 거 같지 않은가.' },
]);

const bossDefeat = L([
  { speaker: '하이른', text: '나는 모두를 지키려 했다.' },
  { speaker: '하이른', text: '지쳤다. 하지만 잘했다, 아이야.' },
  { speaker: '카일런', text: '하이른 님... 감사해요. 제 빈자리, 잊지 않을게요.' },
  { speaker: '보린', text: '지키는 마음이... 이렇게까지 갔었구만.' },
]);

export const ZONE5 = Object.freeze({
  intro,
  preBattle: Object.freeze([preBattle1, preBattle2]),
  postBattle: Object.freeze([postBattle1, postBattle2]),
  bossIntro,
  bossDefeat,
});

export default ZONE5;
