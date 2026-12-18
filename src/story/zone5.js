// 잿빛 왕좌 권역 대사 데이터: intro, 일반전투 2회, 각자의 잃은 기억, 하이른 보스, 선택 클라이맥스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '잿빛 왕좌. 검은 왕좌 위로, 불티가 떠돌았다.' },
  { speaker: '내레이션', text: '여섯 명이, 왕좌 앞에 섰다.' },
  { speaker: '알드릭', text: '(가슴을 만지며) 누이의 얼굴은, 기억에 없습니다.' },
  { speaker: '보린', text: '첫 망치를 쥐던 날도, 사라져 버렸어.' },
  { speaker: '리라', text: '(조용히) ...엄마가 부르던 노래, 잊었어.' },
  { speaker: '미라', text: '첫 마법을, 썼던 날이 없어요.' },
  { speaker: '세렌', text: '(온유하게) 서약을 가르쳐 주신 분을, 모르겠습니다.' },
  { speaker: '카엘', text: '하, 뭘 잃었는지조차 모르니, 아마 자유로운 거다.' },
]);

const preBattle1 = L([
  { speaker: '내레이션', text: '왕좌의 문 앞, 잿빛 기사들이 기다렸다.' },
  { speaker: '알드릭', text: '(등불을 높이 들며) 시야가, 좁아집니다.' },
  { speaker: '보린', text: '됐어! 왕좌야 뭐야, 대장간 지키듯 싸운다!' },
  { speaker: '리라', text: '(활을 가리키며) ...들어가라.' },
  { speaker: '미라', text: '하이른의, 기운이 차갑습니다.' },
  { speaker: '카엘', text: '하, 도둑이 왕궁이라니, 반찬값이나 노리라.' },
]);

const preBattle2 = L([
  { speaker: '내레이션', text: '검은 왕좌를 둘러싼, 안개가 두껍게 피어났다.' },
  { speaker: '세렌', text: '(온유하게) ...잊힌 것의, 안개입니다.' },
  { speaker: '알드릭', text: '(검을 들며) 보스를 향해, 나아갑시다.' },
  { speaker: '보린', text: '대장장이로서, 이 망치로 끝내겠다!' },
  { speaker: '리라', text: '(조용히) ...노래가, 다시 들린다.' },
  { speaker: '카엘', text: '하하, 귀신들래. 재밌네.' },
]);

const postBattle1 = L([
  { speaker: '내레이션', text: '잿빛 기사들이, 무너졌다.' },
  { speaker: '세렌', text: '(조용히) ...하이른이, 여기 있습니다.' },
  { speaker: '알드릭', text: '(검을 내려놓으며) ...끝이, 가깝습니다.' },
  { speaker: '보린', text: '헛헛하다... 왕좌의, 불씨.' },
  { speaker: '리라', text: '(가슴을 쥐며) ...노래가, 다시.' },
  { speaker: '미라', text: '세렌 씨, 정말, 마지막이죠?' },
  { speaker: '카엘', text: '하, 나는, 무서워.' },
]);

const postBattle2 = L([
  { speaker: '내레이션', text: '검은 왕좌 앞에, 여섯 명이 섰다.' },
  { speaker: '알드릭', text: '(등불을 높이 들며) 하이른, 만나러 갑니다.' },
  { speaker: '보린', text: '됐어! 대장간, 지키듯!' },
  { speaker: '리라', text: '(조용히) ...끝이다.' },
  { speaker: '미라', text: '무, 무섭지만, 갑니다.' },
  { speaker: '세렌', text: '(온유하게) ...끝까지, 함께하겠습니다.' },
  { speaker: '카엘', text: '하, 끝에서, 보물이나.' },
]);

const bossIntro = L([
  { speaker: '내레이션', text: '검은 왕좌 위로, 불꽃이 떨렸다.' },
  { speaker: '내레이션', text: '잿빛 군주 하이른이, 앉았다.' },
  { speaker: '하이른', text: '(느리게) ...오래, 지쳤다.' },
  { speaker: '하이른', text: '천 년을, 이 불꽃을 지켰다.' },
  { speaker: '하이른', text: '백성이, 죽는 것을 보지 못해.' },
  { speaker: '하이른', text: '눈앞에서, 사라지는 것. 견디지 못했다.' },
  { speaker: '하이른', text: '그래서, 그들의 기억을 태웠다.' },
  { speaker: '하이른', text: '기억은, 죽음보다 오래 남아.' },
  { speaker: '하이른', text: '안개 속에, 그들을 두었지.' },
  { speaker: '하이른', text: '그러면, 안 죽어.' },
  { speaker: '하이른', text: '(슬프게) 나는, 모두를 지키려 했다.' },
  { speaker: '하이른', text: '그러나, 불꽃은 안개가 되었다.' },
  { speaker: '하이른', text: '불꽃은, 이제 그것뿐이다.' },
  { speaker: '하이른', text: '불꽃만, 남았다.' },
  { speaker: '하이른', text: '(느리게) ...내려와라, 등불의 아이들아.' },
]);

const bossDefeat = L([
  { speaker: '내레이션', text: '하이른의 갑옷이, 잿빛으로 무너졌다.' },
  { speaker: '하이른', text: '(웃으며) ...지쳤다. 하지만, 잘했다.' },
  { speaker: '하이른', text: '불꽃은, 너희에게로.' },
  { speaker: '내레이션', text: '하이른이, 왕좌에서 쓰러졌다.' },
  { speaker: '내레이션', text: '검은 왕좌 밑에서, 심장이 두근거렸다.' },
  { speaker: '내레이션', text: '불꽃의 심장이, 빛났다.' },
  { speaker: '카엘', text: '하... 이걸, 뭘...' },
  { speaker: '세렌', text: '(온유하게) ...선택의, 시간입니다.' },
  { speaker: '내레이션', text: '불꽃의 심장이, 물었다.' },
  { speaker: '내레이션', text: '무엇을, 택하느냐.' },
]);

export const ZONE5 = Object.freeze({
  intro,
  preBattle: Object.freeze([preBattle1, preBattle2]),
  postBattle: Object.freeze([postBattle1, postBattle2]),
  bossIntro,
  bossDefeat,
});

export default ZONE5;
