// 잿들판 권역 대사 데이터: intro, 일반전투 2회, 오거 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '잿들판. 불탄 농가 사이로 잿빛이 내려앉았다.' },
  { speaker: '리라', text: '(잠시 멈추며) ...집을 태운 냄새가 난다.' },
  { speaker: '카엘', text: '하, 집이라고? 여기엔 재만 남아 있어.' },
  { speaker: '보린', text: '저 멀리, 피난민들이 모여 있다!' },
  { speaker: '미라', text: '정말... 정말 많구나. 도망치는 사람들이.' },
  { speaker: '알드릭', text: '(등불을 높이 들며) 두려워 마십시오. 불씨가 있습니다.' },
  { speaker: '세렌', text: '(온유하게) 서약은, 약한 이를 두지 않습니다.' },
]);

const preBattle1 = L([
  { speaker: '내레이션', text: '불탄 초가 앞에서, 피난민 가족이 무릎을 꿇었다.' },
  { speaker: '피난민', text: '(떨며) 제발... 우리 아이를 구해 주세요.' },
  { speaker: '보린', text: '됐어! 안개 놈들, 내가 박살내지!' },
  { speaker: '카엘', text: '아이 데리고 와요, 아줌마. 여기 재투성이래요.' },
]);

const preBattle2 = L([
  { speaker: '내레이션', text: '불탄 정자에, 검게 탄 인형이 놓여 있었다.' },
  { speaker: '카엘', text: '(집을 들어올리며) ...인형? 하하, 이거 돈 될까.' },
  { speaker: '리라', text: '(잔잔히) ...남의 것을 훔치려 하나.' },
  { speaker: '카엘', text: '훔치기? 이건... 아이가 버린 거야.' },
  { speaker: '미라', text: '(인형을 바라보며) ...누군가의, 아이 거였구나.' },
]);

const postBattle1 = L([
  { speaker: '내레이션', text: '전투 후, 피난민들이 알드릭 앞에 선물을 놓았다.' },
  { speaker: '피난민', text: '대장님... 불씨가 꺼지지 않도록, 이걸요.' },
  { speaker: '알드릭', text: '(손수건과 불씨 주머니를 받아) ...감사합니다.' },
  { speaker: '보린', text: '후, 이게 뭔가? 등불 기름 냄새가 나.' },
]);

const postBattle2 = L([
  { speaker: '내레이션', text: '두 번째 전투 뒤, 피난민이 조용히 입을 열었다.' },
  { speaker: '피난민', text: '대장님... 불꽃, 약해집니다.' },
  { speaker: '피난민', text: '매번 싸울 때마다, 등불이 더 떨린답니다.' },
  { speaker: '세렌', text: '(눈을 감으며) ...그것은, 서약의 대가입니다.' },
  { speaker: '미라', text: '서약... 서약이 불꽃을? 정말?' },
]);

const bossIntro = L([
  { speaker: '내레이션', text: '잿더미가 갈라지며, 거대한 오거가 나타났다.' },
  { speaker: '내레이션', text: '오거의 눈에서 잿빛 눈물이 흘러내렸다.' },
  { speaker: '카엘', text: '하, 하하... 울고 있어? 이 거인.' },
  { speaker: '미라', text: '(등불을 가리며) 안개가, 그를 가둬 두고 있어요.' },
  { speaker: '알드릭', text: '(검을 든 채) ...그는, 싸우고 싶지 않은 겁니다.' },
]);

const bossDefeat = L([
  { speaker: '내레이션', text: '오거의 몸이 잿빛으로 흩어지기 시작했다.' },
  { speaker: '오거', text: '(잿빛 속으로) ...왕이시여...' },
  { speaker: '세렌', text: '(얼른 고개를 돌리며) ...!' },
  { speaker: '리라', text: '(조용히) ...왕이라고? 그 거인이.' },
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
