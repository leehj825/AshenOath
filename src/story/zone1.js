// 잿들판 권역 대사 데이터: intro, 일반전투 2회, 오거 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '잿들판. 불탄 농가 사이로 잿빛이 내려앉았다.' },
  { speaker: '카일런', text: '손이 떨려요. 불이... 너무 커요.' },
  { speaker: '브란', text: '숨부터 쉬어라. 한 걸음만 가자.' },
]);

const preBattle1 = L([
  { speaker: '카일런', text: '무서워요. 처음 싸움을 해요.' },
  { speaker: '브란', text: '검보다 먼저 발. 발이 가면 검도 간다.' },
]);

const preBattle2 = L([
  { speaker: '내레이션', text: '헛간 쪽에서 누군가 부르는 소리가 들렸다.' },
  { speaker: '카일런', text: '누가... 저쪽에서 불러요.' },
  { speaker: '브란', text: '살려달라는 소리면, 가 봐야지.' },
]);

const postBattle1 = L([
  { speaker: '카일런', text: '제가... 지킨 건가요?' },
  { speaker: '브란', text: '지킨 거다. 손 떨리는 것도 같이 말이다.' },
  { speaker: '피난민 소년', text: '형, 고마워요!' },
]);

const postBattle2 = L([
  { speaker: '세렌', text: '살려... 주셔서... 감사합니다.' },
  { speaker: '세렌', text: '불씨는... 지키는 자에게 대가를 치르게 한다.' },
  { speaker: '카일런', text: '어디 다치셨어요? 쉬세요.' },
]);

const bossIntro = L([
  { speaker: '내레이션', text: '길목을 막아선 오거. 피부가 잿빛으로 뒤덮였다.' },
  { speaker: '카일런', text: '저 사람... 농부의 허리띠를 차고 있어요.' },
  { speaker: '카일런', text: '저 사람도... 피해자예요.' },
]);

const bossDefeat = L([
  { speaker: '오거', text: '...왕이시여...' },
  { speaker: '내레이션', text: '오거는 잿빛으로 녹아 사라졌다.' },
  { speaker: '카일런', text: '눈을 감아줬어요. 이제 안 아프겠죠.' },
]);

export const ZONE1 = Object.freeze({
  intro,
  preBattle: Object.freeze([preBattle1, preBattle2]),
  postBattle: Object.freeze([postBattle1, postBattle2]),
  bossIntro,
  bossDefeat,
});

export default ZONE1;
