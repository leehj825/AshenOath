// 가시숲 권역 대사 데이터: intro, 일반전투 2회, 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '가시숲. 요새로 가는 큰길은 안개에 잠겼다. 남은 것은 숲속 지름길뿐이었다.' },
  { speaker: '카엘', text: '큰길로 가면 열흘, 이리로 가면 사흘이야.' },
  { speaker: '세렌', text: '그 사흘 동안 안개는 어디까지 오나요?' },
  { speaker: '카엘', text: '우리보다 빠르지 않길 빌어야지.' },
  { speaker: '브란', text: '대열을 흩트리지 마라. 콜록.' },
]);

const preBattle1 = L([
  { speaker: '피난민', text: '살려 주십시오! 다리를 다쳤습니다.' },
  { speaker: '카엘', text: '데려가면 느려져. 우리도 위험해진다고.' },
  { speaker: '카일런', text: '두고 가면 이 사람은 죽어요.' },
  { speaker: '카엘', text: '...겁쟁이인 줄 알았는데 고집은 있네. 좋아, 왼쪽 샛길로 빠져.' },
]);

const preBattle2 = L([
  { speaker: '내레이션', text: '고블린 주술사의 북소리에 맞춰 가시가 길을 덮었다.' },
  { speaker: '보린', text: '저 북 치는 놈부터 잡아야겠는데.' },
  { speaker: '카일런', text: '보린 씨가 앞을 막아 주시면 제가 옆으로 돌아갈게요.' },
  { speaker: '브란', text: '호오. 이젠 작전도 짜는구나.' },
]);

const postBattle1 = L([
  { speaker: '피난민', text: '고맙습니다. 마을 사람들은 다 남쪽 피난촌으로 갔습니다.' },
  { speaker: '카엘', text: '어느 마을?' },
  { speaker: '피난민', text: '우물가에 큰 느티나무가 있는 마을이요.' },
  { speaker: '카엘', text: '...느티나무. 아니, 됐어. 상관없어.' },
  { speaker: '세렌', text: '피난촌에 아이들도 있었나요? 일곱 살쯤 된 사내아이요.' },
  { speaker: '피난민', text: '여럿 있었지요. 찾는 아이가 있으십니까?' },
  { speaker: '세렌', text: '...아니요. 얼굴을 모르니, 찾을 수가 없네요.' },
]);

const postBattle2 = L([
  { speaker: '브란', text: '카일런, 잠깐 앉자. 콜록... 콜록.' },
  { speaker: '카일런', text: '돌아가요. 어디서 쉬면서 고치면...' },
  { speaker: '브란', text: '고치는 병이 아니다. 성당에서부터 알고 있었어.' },
  { speaker: '카일런', text: '그런데 왜 따라오셨어요?' },
  { speaker: '브란', text: '약속을 했거든. 네가 혼자 설 수 있을 때까지 곁에 있기로.' },
  { speaker: '카일런', text: '누구랑요?' },
  { speaker: '브란', text: '그건 말이다, 리...' },
  { speaker: '내레이션', text: '그 이름은 카일런의 귀에 닿기 전에 흩어졌다.' },
  { speaker: '카일런', text: '네? 방금 뭐라고 하셨어요?' },
  { speaker: '브란', text: '...그렇구나. 말해 줘도 안 되는구나.' },
]);

const bossIntro = L([
  { speaker: '내레이션', text: '숲의 출구에서 거대한 그림자가 일어섰다. 목에는 낡은 앞치마가 감겨 있었다.' },
  { speaker: '카엘', text: '저 앞치마... 국자 무늬...' },
  { speaker: '카일런', text: '아는 사람이에요?' },
  { speaker: '카엘', text: '마사 아줌마. 나 배고프면 밥 줬어. 도둑질해도 줬어.' },
  { speaker: '마사', text: '밥... 식는다... 어디 갔니...' },
  { speaker: '카엘', text: '여기 있어. 여기 있다고, 아줌마.' },
  { speaker: '카일런', text: '카엘, 뒤에 있어도 돼요.' },
  { speaker: '카엘', text: '아니. 남한테 맡기긴 싫어.' },
]);

const bossDefeat = L([
  { speaker: '마사', text: '밥은... 먹고 다녀라...' },
  { speaker: '내레이션', text: '거인은 마을 쪽으로 손을 뻗은 채 재가 되었다.' },
  { speaker: '카엘', text: '...마지막 말이 그거냐.' },
  { speaker: '보린', text: '좋은 사람이었구나.' },
  { speaker: '카엘', text: '시끄러워. 눈에 재가 들어간 거야.' },
]);

export const ZONE2 = Object.freeze({
  intro,
  preBattle: Object.freeze([preBattle1, preBattle2]),
  postBattle: Object.freeze([postBattle1, postBattle2]),
  bossIntro,
  bossDefeat,
});

export default ZONE2;
