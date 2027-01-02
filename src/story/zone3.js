// 가라앉은 지하묘지 권역 대사 데이터: intro, 일반전투 2회, 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '가라앉은 지하묘지. 역대 서약자들이 물 아래 잠든 곳이었다.' },
  { speaker: '세렌', text: '서약자는 죽으면 여기에 이름이 새겨져요.' },
  { speaker: '카일런', text: '브란 님 이름도요?' },
  { speaker: '세렌', text: '누군가 새겨 드려야죠.' },
  { speaker: '카일런', text: '...돌아가는 길에 제가 새길게요.' },
  { speaker: '카엘', text: '돌아갈 수 있으면 말이지.' },
]);

const preBattle1 = L([
  { speaker: '내레이션', text: '사령술사의 주문에 물속의 시신이 몸을 일으켰다.' },
  { speaker: '미라', text: '저, 저분들은 서약자예요. 나라를 지키던 분들인데...' },
  { speaker: '카일런', text: '그럼 빨리 다시 재워 드려요.' },
  { speaker: '보린', text: '방패가 앞이다. 꼬마 마법사는 내 뒤에서 외워.' },
  { speaker: '미라', text: '네! 외우는 동안 맞으면 끊겨요. 꼭 막아 주세요!' },
]);

const preBattle2 = L([
  { speaker: '내레이션', text: '지팡이를 든 사령술사가 앞에 서서 시신들을 부리고 있었다.' },
  { speaker: '미라', text: '저 지휘관만 쓰러뜨리면 나머지는 다시 잠들 거예요!' },
  { speaker: '미라', text: '저 문 안이 명부의 방이에요. 스승님 지팡이가 문에 끼어 있어요!' },
  { speaker: '카일런', text: '먼저 들어가신 거예요. 아직 안에 계실지도 몰라요.' },
  { speaker: '카엘', text: '안에 있는 게 스승님뿐이면 좋겠는데.' },
]);

const postBattle1 = L([
  { speaker: '내레이션', text: '벽에 글자가 새겨져 있었다. 미라가 손끝으로 더듬었다.' },
  { speaker: '미라', text: '"첫 서약자 하이른. 바친 것: 딸의 이름."' },
  { speaker: '카일런', text: '초대 왕도 기억을 잃었어요?' },
  { speaker: '미라', text: '그리고 아래에 누가 덧새겼어요. "그는 아직 살아 있다."' },
  { speaker: '보린', text: '천 년 전 사람이?' },
  { speaker: '세렌', text: '...' },
  { speaker: '카일런', text: '세렌 님, 알고 있었어요?' },
  { speaker: '세렌', text: '성당에 그런 소문이 있었을 뿐이에요.' },
  { speaker: '세렌', text: '그 사람이 정말 살아 있다면... 바친 것을 돌려줄 수도 있을까요?' },
  { speaker: '카일런', text: '네?' },
  { speaker: '세렌', text: '아니에요. 물이 차서 헛소리를 했어요.' },
]);

const postBattle2 = L([
  { speaker: '내레이션', text: '방 안에는 아무도 없었다. 푸른 빛 속에 오르넬의 모습이 떠올랐다.' },
  { speaker: '오르넬', text: '미라. 네가 이걸 듣는다면, 나는 돌아가지 못한 것이다.' },
  { speaker: '오르넬', text: '불꽃은 처음엔 안개를 막았다. 백오십 년 전에 한 번 꺼질 뻔했지. 그 뒤의 기록이...' },
  { speaker: '오르넬', text: '누군가 찢어 갔다. 기록을 믿지 말고, 왕좌에서 네 눈으로 보아라.' },
  { speaker: '미라', text: '스승님, 가지 마세요! 아직 배울 게...' },
  { speaker: '오르넬', text: '작은 불빛은 이제 혼자 켤 수 있지 않느냐.' },
  { speaker: '내레이션', text: '빛이 사라졌다. 미라는 한참 뒤에야 명부를 폈다.' },
  { speaker: '미라', text: '마지막 줄... "카일런. 바친 것: 이름을 지어 준 사람."' },
  { speaker: '카일런', text: '이름을... 지어 준 사람.' },
  { speaker: '카일런', text: '그게 누군데요? 왜 하나도 생각이 안 나요?' },
]);

const bossIntro = L([
  { speaker: '내레이션', text: '왕좌 길로 통하는 수문 앞. 갑옷을 입은 거인이 물속에서 일어섰다.' },
  { speaker: '그렌', text: '멈춰라... 허락 없이는... 못 연다...' },
  { speaker: '미라', text: '갑옷에 이름이 있어요. 수문장 그렌.' },
  { speaker: '카일런', text: '그렌 씨, 우린 불씨를 옮기는 중이에요.' },
  { speaker: '그렌', text: '불씨... 왕께 가면... 안 된다... 또... 태운다...' },
  { speaker: '카일런', text: '태운다니, 뭘요?' },
  { speaker: '그렌', text: '멈춰라!' },
]);

const bossDefeat = L([
  { speaker: '그렌', text: '문을... 닫아 두었다... 백 년을...' },
  { speaker: '그렌', text: '왕은... 사람의 기억을... 태운다...' },
  { speaker: '내레이션', text: '그렌은 수문의 사슬을 쥔 채 재가 되었다. 사슬이 풀리며 문이 열렸다.' },
  { speaker: '보린', text: '이 친구, 우리를 막은 게 아니라 말린 거야.' },
  { speaker: '카일런', text: '가면 안 됐던 걸까요?' },
  { speaker: '미라', text: '아직 몰라요. 그러니까 가서 봐야 해요.' },
  { speaker: '내레이션', text: '모두 잠든 밤, 세렌은 열린 수문 앞에 혼자 서 있었다.' },
  { speaker: '세렌', text: '...한 번 보여 주신 얼굴이, 정말 노아였나요?' },
  { speaker: '내레이션', text: '북쪽의 안개가 대답하듯 일렁였다.' },
]);

export const ZONE3 = Object.freeze({
  intro,
  preBattle: Object.freeze([preBattle1, preBattle2]),
  postBattle: Object.freeze([postBattle1, postBattle2]),
  bossIntro,
  bossDefeat,
});

export default ZONE3;
