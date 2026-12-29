// 가시숲 권역 대사 데이터: intro, 일반전투 2회, 오거 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '가시숲. 짙은 안개가 나뭇가지를 삼켰다.' },
  { speaker: '카엘', text: '여긴 내 놀이터다! 숨어 지낸 곳도 있으니까.' },
  { speaker: '카엘', text: '...저 산굴이, 옛 은신처다.' },
  { speaker: '보린', text: '머리 쓰담쓰담. 동생 같아서 말이다.' },
]);

const preBattle1 = L([
  { speaker: '카엘', text: '너 같은 겁쟁이는 처음이야. 근데 안 도망치네?' },
  { speaker: '카일런', text: '도망치면... 안 돼요. 뒤에 사람이 있으니까요.' },
  { speaker: '카엘', text: '호오, 멋있네. 내 친구로 삼자, 돈 얘기는 나중에.' },
]);

const preBattle2 = L([
  { speaker: '세렌', text: '보린 님, 식량은 아껴야 합니다.' },
  { speaker: '보린', text: '그렇게 아끼면 장수가 못 돼! 한입 더 줘.' },
  { speaker: '브란', text: '허허, 아이들 보는 맛에 산다. 콜록.' },
]);

const postBattle1 = L([
  { speaker: '카엘', text: '봐, 살았잖아? 겁쟁이 1승!' },
  { speaker: '카일런', text: '다음에도 같이 가요. 꼭 같이요.' },
  { speaker: '브란', text: '둘 다 잘했어. 서로를 믿는 거, 그게 힘이지.' },
]);

const postBattle2 = L([
  { speaker: '세렌', text: '보린 님, 내일 아침은 가벼운 식사로 합시다.' },
  { speaker: '보린', text: '아, 안 돼. 내 아침은 내가 지킨다!' },
  { speaker: '브란', text: '별것 아니다. 나이 탓이야. 콜록.' },
]);

const bossIntro = L([
  { speaker: '내레이션', text: '숲의 뿌리가 갈라지며, 거대한 오거가 일어섰다.' },
  { speaker: '카엘', text: '저 천 조각... 내가 밥 얻어먹던 마을 사람이야...' },
  { speaker: '카일런', text: '카엘, 괜찮아? 같이 싸우자.' },
]);

const bossDefeat = L([
  { speaker: '오거', text: '...집에... 가고 싶다...' },
  { speaker: '내레이션', text: '오거는 잿빛으로 녹으며, 마을 쪽을 돌아보았다.' },
  { speaker: '카엘', text: '이제, 정말 편히 자겠지.' },
]);

export const ZONE2 = Object.freeze({
  intro,
  preBattle: Object.freeze([preBattle1, preBattle2]),
  postBattle: Object.freeze([postBattle1, postBattle2]),
  bossIntro,
  bossDefeat,
});

export default ZONE2;
