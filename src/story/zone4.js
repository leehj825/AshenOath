// 불씨 요새 권역 대사 데이터: intro, 일반전투 2회, 세렌 고백, 보린 대장간, 잿빛 기사 카스파르 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '불씨 요새. 붉은 용광로의 불이 식어 있었다.' },
  { speaker: '보린', text: '후... 여기가, 내 대장간이다.' },
  { speaker: '보린', text: '첫 망치는 기억에 없으나, 손은 이 자리를 안다.' },
  { speaker: '리라', text: '(조용히) ...불은, 꺼져 있다.' },
  { speaker: '미라', text: '이 붉은 기운... 따뜻하긴 한데, 이상해요.' },
  { speaker: '세렌', text: '(온유하게) ...옛 불의, 기운입니다.' },
  { speaker: '알드릭', text: '(붉은 빛을 보며) 보린, 여기가... 네 고향이십니다.' },
  { speaker: '카엘', text: '하, 대장장이 집에 도둑이라니, 운이 없네.' },
]);

const preBattle1 = L([
  { speaker: '내레이션', text: '용광로 뒤편에서 오크가 일어섰다.' },
  { speaker: '보린', text: '됐어! 내 대장간에, 이놈들이?' },
  { speaker: '카엘', text: '하하, 오크가 대장간을 점령했나, 재미있네.' },
  { speaker: '리라', text: '(활을 가리키며) ...들어가라.' },
  { speaker: '미라', text: '보린, 조심해! 안개가 그들을 싸고 있어.' },
]);

const preBattle2 = L([
  { speaker: '내레이션', text: '가시숲을 거친 안개가, 붉은 불빛을 먹었다.' },
  { speaker: '알드릭', text: '(등불을 높이 들며) 시야가, 좁아집니다.' },
  { speaker: '카엘', text: '하, 눈이 안 보이는 거지, 무서운 게 아니라.' },
  { speaker: '세렌', text: '(온유하게) ...잊힌 것의, 안개입니다.' },
  { speaker: '보린', text: '됐어! 불로 태워버리겠다, 이 안개를!' },
]);

const postBattle1 = L([
  { speaker: '세렌', text: '(조용히) ...내가, 알고 있었습니다.' },
  { speaker: '세렌', text: '서약이, 기억을 먹는다는 것. 처음부터.' },
  { speaker: '리라', text: '(차갑게) ...하. 역시, 네가.' },
  { speaker: '미라', text: '세, 세렌 씨! 왜, 그걸 숨긴 거야!' },
  { speaker: '카엘', text: '하... 도둑한테라도, 말했어야지.' },
  { speaker: '보린', text: '(세렌을 붙잡으며) 세렌! 제발, 말해라!' },
  { speaker: '보린', text: '네가 숨겨도! 우리, 같이 간 거다!' },
  { speaker: '알드릭', text: '(검을 내려놓으며) ...세렌, 나는, 용서합니다.' },
  { speaker: '알드릭', text: '하지만... 마음은, 아파요.' },
  { speaker: '세렌', text: '(눈물을 흘리며) ...용서해 주셔서, 감사합니다.' },
]);

const postBattle2 = L([
  { speaker: '내레이션', text: '보린이, 식은 용광로 앞에 섰다.' },
  { speaker: '보린', text: '(망치를 들어) ...여기다. 이 불, 다시 피우자.' },
  { speaker: '보린', text: '첫 망치를 쥐던 날은 없으나, 손은 기억하더군.' },
  { speaker: '미라', text: '보린, 그게... 서약의 대가였구나.' },
  { speaker: '세렌', text: '(조용히) ...그리하여, 불이 되살아납니다.' },
  { speaker: '보린', text: '(케이스를 두드리며) 이놈, 새 것으로 갈아주마.' },
  { speaker: '보린', text: '알드릭, 이건 너에게. 불씨가, 꺼지지 않게.' },
  { speaker: '알드릭', text: '(새 케이스를 받으며) ...감사합니다, 보린.' },
  { speaker: '리라', text: '(조용히) ...따뜻하군.' },
  { speaker: '내레이션', text: '붉은 용광로가, 다시 빛났다.' },
]);

const bossIntro = L([
  { speaker: '내레이션', text: '용광로 앞에서, 잿빛 기사가 서 있었다.' },
  { speaker: '내레이션', text: '갑옷 아래, 알드릭의 옛 지휘관 카스파르가 있었다.' },
  { speaker: '알드릭', text: '(검을 멈추며) ...카스파르 선생님?' },
  { speaker: '카스파르', text: '(정중히) ...알드릭. 오랜만이구나.' },
  { speaker: '카스파르', text: '(슬프게) 그 불씨, 이제... 그만 가져가라.' },
  { speaker: '카스파르', text: '왕좌까지 가면, 너는, 더 잃는다.' },
  { speaker: '카스파르', text: '돌아가자, 제자여. 잿빛은 너를 부르지 않는다.' },
  { speaker: '보린', text: '됐어! 스승이건 뭐건, 대장간은 우리 거다!' },
  { speaker: '리라', text: '(활을 가리키며) ...돌아갈 수 없어.' },
  { speaker: '알드릭', text: '(검을 든 채) ...선생님, 저는, 못 돌아갑니다.' },
]);

const bossDefeat = L([
  { speaker: '내레이션', text: '카스파르의 갑옷이, 잿빛으로 무너졌다.' },
  { speaker: '카스파르', text: '(평온히) ...알드릭. 들었느냐.' },
  { speaker: '카스파르', text: '불꽃은, 우리를 데우려 한 거짓뿐이었다.' },
  { speaker: '카스파르', text: '그러나, 그 거짓으로 우리는 오래 살았다.' },
  { speaker: '카스파르', text: '(검듭을 건네며) ...이것은, 내 검듭이다.' },
  { speaker: '카스파르', text: '왕을 찾아라, 아이야.' },
  { speaker: '알드릭', text: '(검듭을 품으며) ...선생님.' },
  { speaker: '카스파르', text: '(웃으며) ...서약은, 너의 것이 되라.' },
  { speaker: '내레이션', text: '카스파르는, 잿빛 속으로 평온히 사라졌다.' },
]);

export const ZONE4 = Object.freeze({
  intro,
  preBattle: Object.freeze([preBattle1, preBattle2]),
  postBattle: Object.freeze([postBattle1, postBattle2]),
  bossIntro,
  bossDefeat,
});

export default ZONE4;
