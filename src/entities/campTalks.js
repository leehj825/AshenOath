// 야영 대화 데이터 (pure, no imports) — 14개 대화, zone/minZone 필터링
// needs: [charIds]가 있으면 그 인물이 파티에 있어야 eligible

const NAMES = ['카일런', '브란', '세렌', '보린', '카엘', '미라'];

export const CAMP_TALKS = [
  { id: 'talk1', minZone: 0, needs: ['bran'], lines: [
    { speaker: '카일런', text: '스승님, 아직도 손이 떨려요.' },
    { speaker: '브란', text: '밥은 넘어가냐?' },
    { speaker: '카일런', text: '조금요.' },
    { speaker: '브란', text: '그럼 됐다. 난 첫 싸움 뒤에 이틀을 굶었다.' },
    { speaker: '카일런', text: '스승님이요?' },
    { speaker: '브란', text: '지금 네가 나보다 낫다는 얘기다.' },
  ] },
  { id: 'talk2', minZone: 0, needs: ['seren', 'bran'], lines: [
    { speaker: '카일런', text: '브란 님은 뭘 바치셨어요?' },
    { speaker: '브란', text: '첫 주군의 얼굴. 그분을 위해 울었던 건 기억나는데 얼굴이 없다.' },
    { speaker: '세렌', text: '그래도 괜찮으세요?' },
    { speaker: '브란', text: '괜찮지 않지. 그래서 밤마다 아는 사람 이름을 외운다.' },
    { speaker: '세렌', text: '...저도 외워 볼게요. 하나는 이름밖에 안 남았지만.' },
  ] },
  { id: 'talk3', minZone: 1, needs: ['bran', 'borin'], lines: [
    { speaker: '보린', text: '브란, 기침 소리가 풀무 같다.' },
    { speaker: '브란', text: '네놈 코골이보단 조용하다.' },
    { speaker: '보린', text: '...얼마나 남았냐.' },
    { speaker: '브란', text: '숲은 넘긴다.' },
    { speaker: '보린', text: '요새에 맡긴 물건은 그대로 있다.' },
    { speaker: '브란', text: '그럼 됐다. 술이나 따라.' },
  ] },
  { id: 'talk4', minZone: 1, needs: ['kael', 'borin'], lines: [
    { speaker: '카엘', text: '그 국 한 그릇만.' },
    { speaker: '보린', text: '아까 두 그릇 먹었다.' },
    { speaker: '카엘', text: '맛없던데.' },
    { speaker: '보린', text: '나도 안다. 어머니 맛이 안 나. 그 맛이 뭐였는지도 모르겠어.' },
    { speaker: '카엘', text: '...그럼 소금 더 넣어 봐. 아줌마들은 다 그랬어.' },
  ] },
  { id: 'talk5', minZone: 1, needs: ['kael'], lines: [
    { speaker: '카일런', text: '카엘은 왜 늘 선불을 받아요?' },
    { speaker: '카엘', text: '나중에 준다는 사람은 나중에 없거든.' },
    { speaker: '카일런', text: '죽어서요?' },
    { speaker: '카엘', text: '죽든가, 까먹든가. 나도 마을 이름을 까먹었고.' },
    { speaker: '카일런', text: '그럼 저는 반만 드릴게요. 나머지 받으러 끝까지 와야 하게.' },
    { speaker: '카엘', text: '너 은근히 무섭다.' },
  ] },
  { id: 'talk6', minZone: 2, needs: ['mira'], lines: [
    { speaker: '미라', text: '엄마가 불러 주던 별 노래가 있었는데, 가사를 바쳤어요.' },
    { speaker: '카일런', text: '곡조는요?' },
    { speaker: '미라', text: '그건 남았어요. 흠흠... 흠.' },
    { speaker: '카일런', text: '어? 그 노래, 어디서 들은 것 같아요.' },
    { speaker: '미라', text: '아랫마을에서 많이 부르던 자장가예요.' },
  ] },
  { id: 'talk7', minZone: 2, needs: ['mira', 'seren'], lines: [
    { speaker: '미라', text: '세렌 님, 바친 기억은 정말 못 돌려받아요?' },
    { speaker: '세렌', text: '돌려받을 수 있다면, 미라는 뭘 내놓겠어요?' },
    { speaker: '미라', text: '네? 그런 건 생각 안 해 봤어요.' },
    { speaker: '세렌', text: '저는 자주 해요.' },
  ] },
  { id: 'talk8', minZone: 2, needs: ['mira'], lines: [
    { speaker: '미라', text: '스승님은 제 첫 마법을 보고 박수를 치셨어요.' },
    { speaker: '카일런', text: '어떤 마법이었는데요?' },
    { speaker: '미라', text: '촛불만 한 빛이요. 어두운 게 무서워서 만들었어요.' },
    { speaker: '카일런', text: '지금 보여 줄 수 있어요?' },
    { speaker: '미라', text: '네. 오늘은 저보다 카일런이 필요해 보여서요.' },
  ] },
  { id: 'talk9', minZone: 1, needs: ['borin'], lines: [
    { speaker: '보린', text: '망치는 팔로 치는 게 아니다. 어깨로 떨어뜨려.' },
    { speaker: '카일런', text: '검도 그래요?' },
    { speaker: '보린', text: '뭐든 그래. 힘을 쓰려고 하면 빗나가.' },
    { speaker: '카일런', text: '아, 박혔다!' },
    { speaker: '보린', text: '못 하나 박았다고 눈이 반짝이긴.' },
  ] },
  { id: 'talk10', minZone: 2, needs: ['seren', 'borin'], lines: [
    { speaker: '보린', text: '사제 아가씨, 요즘 밤에 잠꼬대를 하더라.' },
    { speaker: '세렌', text: '뭐라고 하던가요?' },
    { speaker: '보린', text: '"가져가겠습니다"라던데.' },
    { speaker: '세렌', text: '...약초 심부름 꿈이었나 봐요.' },
  ] },
  { id: 'talk11', minZone: 3, needs: ['borin', 'mira'], lines: [
    { speaker: '미라', text: '대장간은 왜 하필 요새 안에 지으셨어요?' },
    { speaker: '보린', text: '병사들이 밤낮없이 날붙이를 망가뜨렸거든.' },
    { speaker: '미라', text: '시끄러웠겠네요.' },
    { speaker: '보린', text: '시끄러웠지. 그 소리가 제일 그립구나.' },
    { speaker: '카일런', text: '다시 세울 때 첫 못은 제가 박을게요.' },
  ] },
  { id: 'talk12', minZone: 3, needs: ['borin', 'mira'], lines: [
    { speaker: '카일런', text: '편지에 적힌 이름, 다시 읽어 줘요.' },
    { speaker: '미라', text: '리나.' },
    { speaker: '카일런', text: '리... 또 흩어졌어요.' },
    { speaker: '미라', text: '그럼 내일 또 읽을게요.' },
    { speaker: '보린', text: '빵 잘 굽는 여자였다. 브란이 자주 얻어먹었지. 이것도 흩어지냐?' },
    { speaker: '카일런', text: '네. 근데 빵 얘기를 들으니까 배가 고파요.' },
  ] },
  { id: 'talk13', minZone: 4, needs: ['borin', 'mira'], lines: [
    { speaker: '카일런', text: '왕도 처음엔 우리 같았을까요?' },
    { speaker: '보린', text: '그랬겠지. 옆에서 말려 줄 놈이 없었던 거고.' },
    { speaker: '미라', text: '저는 말릴 거예요. 카일런이 이상한 결정을 하면요.' },
    { speaker: '카일런', text: '그럼 안심이네요.' },
  ] },
  { id: 'talk14', minZone: 0, lines: [
    { speaker: '카일런', text: '오늘 만난 사람 이름을 하나씩 떠올려 보자.' },
    { speaker: '카일런', text: '잊기 전에 얼굴이랑 목소리까지.' },
    { speaker: '카일런', text: '...붉은 목도리. 이건 누가 줬더라.' },
    { speaker: '카일런', text: '내일도 이 불 앞에서 다시 떠올려 볼 거야.' },
  ] },
];

export function pickCampTalk(a, b, c) {
  let zoneIndex, rng, partyIds;
  let rngOnly = false;
  if (typeof a === 'function') {
    rng = a;
    rngOnly = true;
  } else {
    zoneIndex = a;
    rng = b;
    partyIds = c;
  }
  rng = rng || Math.random;

  // rng-only callers have no zone/party context: keep the original
  // first-14 pool so legacy outcomes (0 -> talk1, 0.999 -> talk14) hold.
  // Zone-aware callers see the full pool, filtered by zone and party.
  let pool = rngOnly ? CAMP_TALKS.slice(0, 14) : CAMP_TALKS;
  if (partyIds) {
    const eligible = CAMP_TALKS.filter(
      (t) => !t.needs || t.needs.every((n) => partyIds.includes(n))
    );
    pool = eligible.length ? eligible : CAMP_TALKS.filter((t) => !t.needs);
  }

  if (zoneIndex != null) {
    const byMin = pool.filter((t) => (t.minZone ?? 0) <= zoneIndex);
    if (byMin.length) pool = byMin;
  }

  if (!pool.length) pool = CAMP_TALKS;
  let index = Math.floor(rng() * pool.length);
  if (index > pool.length - 1) index = pool.length - 1;
  if (index < 0) index = 0;
  return pool[index] ?? pool[0];
}

export default CAMP_TALKS;

export { NAMES };
