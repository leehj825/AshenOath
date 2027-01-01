// 잿빛 왕좌 권역 대사 데이터: intro, 일반전투 2회, 보스 (순수)

const L = (lines) => Object.freeze(lines);

const intro = L([
  { speaker: '내레이션', text: '왕좌의 방. 거대한 불꽃이 타고 있었다. 그런데 불꽃 끝에서 잿빛 안개가 흘러나오고 있었다.' },
  { speaker: '미라', text: '안개가... 불꽃에서 나와요.' },
  { speaker: '보린', text: '우린 불 끄는 놈을 찾으러 온 게 아니었어. 불이 문제였구만.' },
  { speaker: '카일런', text: '그럼 이 불씨를 넣으면...' },
  { speaker: '미라', text: '한동안 다시 맑게 타겠죠. 누군가의 기억을 전부 태우면서요.' },
  { speaker: '세렌', text: '왕의 말은 거짓이었어요. 여긴 돌려받는 곳이 아니라 넣는 곳이에요.', if: 'seren_spared' },
]);

const preBattle1 = L([
  { speaker: '카일런', text: '무서워요. 그런데 이젠 발이 먼저 나가요.' },
  { speaker: '보린', text: '그 영감이 들었으면 사흘은 자랑했겠다.' },
]);

const preBattle2 = L([
  { speaker: '미라', text: '기록에서 빠진 부분을 알겠어요. 불이 꺼지려 하자, 왕이 백성의 기억을 통째로 넣었어요.' },
  { speaker: '카일런', text: '사람들을 지키려고요?' },
  { speaker: '미라', text: '네. 그리고 태워진 사람들이 첫 번째 괴물이 됐어요.' },
]);

const postBattle1 = L([
  { speaker: '내레이션', text: '계단 벽마다 태워진 기억들이 그림처럼 어른거렸다.' },
  { speaker: '카일런', text: '방금 저기... 빵 굽는 여자가 붉은 실로 뜨개질을 했어요.' },
  { speaker: '미라', text: '아는 사람이에요?' },
  { speaker: '카일런', text: '모르겠어요. 모르겠는데, 지나가기가 싫어요.' },
]);

const postBattle2 = L([
  { speaker: '보린', text: '끄면 어떻게 되냐?' },
  { speaker: '미라', text: '안개는 끝나요. 하지만 불꽃 없는 겨울이 올 거예요. 아주 긴.' },
  { speaker: '카일런', text: '켜면요?' },
  { speaker: '미라', text: '...카일런이 우리를 잊어요. 전부.' },
  { speaker: '보린', text: '지금 정하지 마라. 왕 얼굴이나 보고 정해.' },
]);

const bossIntro = L([
  { speaker: '내레이션', text: '불꽃 앞에 늙은 왕이 앉아 있었다. 가슴에는 빈 자리를 움켜쥔 손자국이 남아 있었다.' },
  { speaker: '하이른', text: '마지막 불씨를 가져왔구나. 착한 아이다.' },
  { speaker: '카일런', text: '안개가 불꽃에서 나오는 거, 알고 있었죠?' },
  { speaker: '하이른', text: '알지. 끄면 겨울에 절반이 얼어 죽는다. 그것도 아느냐?' },
  { speaker: '카일런', text: '그래서 사람을 태웠어요?' },
  { speaker: '하이른', text: '열을 태워 백을 살렸다. 다음엔 백을 태워 천을 살렸지.' },
  { speaker: '카일런', text: '딸 이름은요? 그것도 누굴 살리려고 바친 거죠?' },
  { speaker: '하이른', text: '...딸이, 있었나.' },
  { speaker: '하이른', text: '됐다. 불씨를 내놓아라. 나는 끄게 둘 수 없다.' },
]);

const bossDefeat = L([
  { speaker: '하이른', text: '천 년을 지켰는데... 무엇을 지키려 했는지 모르겠구나.' },
  { speaker: '카일런', text: '사람이요. 처음엔 분명히 사람이었을 거예요.' },
  { speaker: '하이른', text: '그럼 네가 정해라. 나는 너무 오래 혼자 정했다.' },
  { speaker: '내레이션', text: '왕은 재가 되었다. 불꽃의 심장이 카일런을 향해 열렸다.' },
]);

export const ZONE5 = Object.freeze({
  intro,
  preBattle: Object.freeze([preBattle1, preBattle2]),
  postBattle: Object.freeze([postBattle1, postBattle2]),
  bossIntro,
  bossDefeat,
});

export default ZONE5;
