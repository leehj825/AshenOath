// 가시숲 권역 대사 데이터: intro, 일반전투 2회, 오거 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '가시숲. 짙은 안개가 나뭇가지를 삼켰다.' },
  { speaker: '리라', text: '(말없이) ...이 숲은, 나의 숲이었다.' },
  { speaker: '카엘', text: '하, 길 잃겠네. 안개 짙으니까.' },
  { speaker: '보린', text: '됐어, 안개야 뭐, 망치로 뚫으면 되지!' },
  { speaker: '미라', text: '이 안개... 뭔가, 따뜻해. 이상해.' },
  { speaker: '알드릭', text: '(숲의 끝을 가리키며) 마을이, 없습니다.' },
  { speaker: '리라', text: '...껍데기만 남았다. 내 마을이.' },
]);

const preBattle1 = L([
  { speaker: '내레이션', text: '안개 사이로 고블린이 쏟아졌다.' },
  { speaker: '보린', text: '됐어! 이놈들, 숲에서 기어 나오는 게!' },
  { speaker: '카엘', text: '하하, 시야 없으니 다 우리 편이네.' },
  { speaker: '리라', text: '(활을 당기며) ...들어가라.' },
  { speaker: '미라', text: '리라 언니, 왜 안 말해? 무서워?' },
  { speaker: '리라', text: '...무서운 게 아니라, 익숙하다.' },
]);

const preBattle2 = L([
  { speaker: '내레이션', text: '숲이 깊어질수록, 안개가 두꺼워졌다.' },
  { speaker: '알드릭', text: '(등불을 높이 들며) 시야가, 거의 없습니다.' },
  { speaker: '카엘', text: '하, 눈이 안 보이는 거지, 무서운 게 아니라.' },
  { speaker: '미라', text: '이 안개... 누군가, 기억하는 것처럼 느껴져.' },
  { speaker: '세렌', text: '(온유하게) ...그것은, 잊힌 것의 안개입니다.' },
]);

const postBattle1 = L([
  { speaker: '내레이션', text: '전투 뒤, 보린이 불을 피웠다.' },
  { speaker: '보린', text: '후, 이 정도면 됐지. 불이나 피우세.' },
  { speaker: '카엘', text: '아, 따뜻한 불. 이거 돈이면 사야 하나?' },
  { speaker: '세렌', text: '(눈을 감으며) ...잠시, 쉬어도 좋습니다.' },
  { speaker: '리라', text: '...안개 속에, 뭔가 있다.' },
]);

const postBattle2 = L([
  { speaker: '내레이션', text: '안개 너머에서, 반쯤 잊힌 노래가 울렸다.' },
  { speaker: '미라', text: '저건... 누가 부르는 거야?' },
  { speaker: '리라', text: '(입을 다물며) ...!' },
  { speaker: '리라', text: '(세 소리를 흥얼거리다 멈추며) 노래가 있었어. 그 노래가 아니라…' },
  { speaker: '미라', text: '안개가... 우리 기억으로, 되어 있어요!' },
  { speaker: '알드릭', text: '...잊힌 것이, 안개가 된 겁니다.' },
]);

const bossIntro = L([
  { speaker: '내레이션', text: '숲의 뿌리가 갈라지며, 거대한 오거가 일어섰다.' },
  { speaker: '내레이션', text: '오거의 머리에, 시든 뿔이 남아 있었다.' },
  { speaker: '카엘', text: '하, 하하... 이거, 숲 지킴이였겠네.' },
  { speaker: '미라', text: '(등불을 가리며) 안개가, 그를 삼키고 있어요.' },
  { speaker: '알드릭', text: '(검을 든 채) ...그는, 지키고 싶었던 겁니다.' },
  { speaker: '리라', text: '(조용히) ...숲의, 지킴이지.' },
]);

const bossDefeat = L([
  { speaker: '내레이션', text: '오거의 몸이 잿빛으로 흩어지기 시작했다.' },
  { speaker: '오거', text: '(잿빛 속으로) ...숲이여...' },
  { speaker: '카엘', text: '하하, 울어? 나랑 안 맞았지. 괜찮아, 다음엔 술 한 잔씩!' },
  { speaker: '보린', text: '됐어, 이놈도 우리랑 같은 거였지.' },
  { speaker: '리라', text: '(카엘을 바라보며, 조용히) ...고마워. 농담해 줘서.' },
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
