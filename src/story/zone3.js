// 가라앉은 지하묘지 권역 대사 데이터: intro, 일반전투 2회, 오거 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '가라앉은 지하묘지. 찬 물이 계단을 삼켰다.' },
  { speaker: '내레이션', text: '무너진 기록탑 사이로, 푸른 불빛이 떠 있었다.' },
  { speaker: '미라', text: '여기... 여기가 스승이 쓰시던, 기록관이에요!' },
  { speaker: '보린', text: '됐어, 물이 차는데. 망치로 뚫고 들어가자.' },
  { speaker: '카엘', text: '하하, 물에 빠진 기록관. 보물 천지겠지.' },
  { speaker: '알드릭', text: '(등을 낮추며) 불씨가, 물기를 먹습니다.' },
  { speaker: '세렌', text: '(온유하게) ...차갑습니다. 잊힌 자들이, 잠든 곳이겠지요.' },
  { speaker: '리라', text: '(조용히) ...누군가, 여기 묻혀 있다.' },
]);

const preBattle1 = L([
  { speaker: '내레이션', text: '수면 아래로, 잠긴 수문 병사들이 일어섰다.' },
  { speaker: '보린', text: '됐어! 물속 놈들, 내가 집어삼킨다!' },
  { speaker: '카엘', text: '시야가 없으니, 다 우리 편이네.' },
  { speaker: '미라', text: '이 푸른 불빛... 스승의, 마법같아요.' },
  { speaker: '세렌', text: '(눈을 감으며) ...잊힌 것을, 지키는 빛입니다.' },
]);

const preBattle2 = L([
  { speaker: '내레이션', text: '기록탑 중앙에서, 푸른 불이 더 짙어졌다.' },
  { speaker: '미라', text: '여기가, 오르넬 스승의 자리예요...' },
  { speaker: '카엘', text: '하하, 스승 찾으면, 상 주지? 지식은 돈이니까.' },
  { speaker: '보린', text: '됐어, 도적놈. 진지해져.' },
  { speaker: '알드릭', text: '...기록탑을, 지켜냈습니다.' },
]);

const postBattle1 = L([
  { speaker: '내레이션', text: '전투 뒤, 수장된 서랍에서 오르넬의 노트가 나왔다.' },
  { speaker: '미라', text: '스, 스승의 글이에요. 젖었지만...' },
  { speaker: '미라', text: '(읽으며) 서약은... 서약자를 하나, 먹어요.' },
  { speaker: '미라', text: '그들의 기억 하나를, 불꽃에 바친다네요.' },
  { speaker: '보린', text: '...뭐? 그거, 우리도 맞고 있잖아.' },
  { speaker: '보린', text: '(세렌을 보며) ...너, 그거 몰라?' },
  { speaker: '세렌', text: '(입을 다물고) ...' },
  { speaker: '보린', text: '...(조용히) 너, 알고 있었어.' },
]);

const postBattle2 = L([
  { speaker: '내레이션', text: '푸른 불빛이 모여, 한 형상을 이뤘다.' },
  { speaker: '오르넬의 유령', text: '(푸르게 빛으며) 미라... 오랜만이다, 제자야.' },
  { speaker: '미라', text: '스, 스승! 진짜로, 여기 계셨어요!' },
  { speaker: '오르넬의 유령', text: '나는 이제, 기록탑에 스며 있어. 잊힌 자의 불빛이지.' },
  { speaker: '오르넬의 유령', text: '서약이 먹는 기억은, 버려지지 않는다. 불꽃이, 삼킨다.' },
  { speaker: '오르넬의 유령', text: '첫 서약자는... 왕이었다. 하이른.' },
  { speaker: '오르넬의 유령', text: '그가 백성의 기억을 태워, 불꽃을 지켰다.' },
  { speaker: '오르넬의 유령', text: '그리고... 그는, 아직 살아 있다.' },
]);

const bossIntro = L([
  { speaker: '내레이션', text: '수문 문턱에서, 잠긴 수문 장교가 일어섰다.' },
  { speaker: '내레이션', text: '오거의 갑옷에, 물과 이끼가 흘러내렸다.' },
  { speaker: '카엘', text: '하하, 이거, 수문 지킴이였겠네.' },
  { speaker: '미라', text: '(등불을 가리며) 안개가, 그를 잠궈 놓았어요.' },
  { speaker: '알드릭', text: '(검을 든 채) ...그는, 지킴을 잊지 못한 겁니다.' },
  { speaker: '보린', text: '됐어, 물에 빠진 놈도 우리랑 같은 거였지.' },
]);

const bossDefeat = L([
  { speaker: '내레이션', text: '오거의 몸이 푸른 불빛으로 흩어지기 시작했다.' },
  { speaker: '오거', text: '(푸른 불 속으로) ...문은, 잠겨라...' },
  { speaker: '카엘', text: '(세렌을 똑바로 보며) ...알고 있었지, 너.' },
  { speaker: '세렌', text: '...' },
  { speaker: '카엘', text: '서약이, 우리를 먹는다는 거. 알고 있었어?' },
  { speaker: '세렌', text: '(참다못한 듯, 조용히) ...' },
  { speaker: '보린', text: '(한숨 쉬며) ...세렌. 답 좀 해주라.' },
  { speaker: '세렌', text: '...' },
]);

export const ZONE3 = Object.freeze({
  intro,
  preBattle: Object.freeze([preBattle1, preBattle2]),
  postBattle: Object.freeze([postBattle1, postBattle2]),
  bossIntro,
  bossDefeat,
});

export default ZONE3;
