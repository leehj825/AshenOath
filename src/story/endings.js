// 최종 선택과 두 엔딩·후일담 대사 데이터 (순수). if가 붙은 줄은 조건이 맞을 때만 나온다.

const L = (lines) => Object.freeze(lines);

export const FINAL_CHOICE = Object.freeze({
  prompt: '불꽃의 심장이 묻는다. 무엇을 택하느냐.',
  options: Object.freeze([
    { id: 'relight', label: '불씨를 잇다 — 카일런의 모든 기억을 바쳐 불꽃을 맑게 되살린다' },
    { id: 'extinguish', label: '불꽃을 끄다 — 안개를 끝내고 기억을 돌려받는 대신, 긴 겨울을 맞는다' },
  ]),
});

export const ENDING_RELIGHT = L([
  { speaker: '카일런', text: '겨울에 얼어 죽는 사람이 없으면 좋겠어요. 제 걸 전부 넣을게요.' },
  { speaker: '보린', text: '바보 같은 소리 마라! 그럼 넌 뭐가 남아!' },
  { speaker: '카일런', text: '보린 씨가 남잖아요. 절 기억해 줄 거죠?' },
  { speaker: '미라', text: '적어 뒀어요. 스승님 이름, 목도리, 두 번 묶는 매듭까지 전부요.' },
  { speaker: '카일런', text: '그럼 됐어요.' },
  { speaker: '내레이션', text: '불꽃이 맑은 금빛으로 타올랐다. 안개가 천천히 물러갔다.' },
  { speaker: '내레이션', text: '카일런은 눈을 떴다. 낯선 사람들이 울고 있었다.' },
  { speaker: '카일런', text: '왜... 우세요? 제가 뭘 잘못했어요?' },
  { speaker: '보린', text: '아니다. 잘했다. 밥 먹으러 가자, 꼬마.' },
]);

export const ENDING_EXTINGUISH = L([
  { speaker: '카일런', text: '누군가를 계속 태워야 하는 불이면, 끌게요.' },
  { speaker: '미라', text: '겨울이 올 거예요.' },
  { speaker: '카일런', text: '알아요. 그건 사람들이 같이 버텨야죠.' },
  { speaker: '내레이션', text: '방패로 불꽃의 심장을 내리쳤다. 천 년의 불이 한숨처럼 꺼졌다.' },
  { speaker: '내레이션', text: '안개가 한꺼번에 걷혔다. 그리고 태워졌던 기억들이 눈처럼 내렸다.' },
  { speaker: '내레이션', text: '빵 냄새. 붉은 실. 목도리를 두 번 묶어 주는 손.' },
  { speaker: '리나', text: '카일런. 겁이 많은 건 괜찮아. 네 이름은 "새벽을 기다리는 아이"라는 뜻이야.' },
  { speaker: '카일런', text: '...엄마.' },
  { speaker: '카일런', text: '생각났어요. 다 생각났어요.' },
  { speaker: '보린', text: '...감자를 먼저 볶는 거였구만. 어머니 국은.' },
]);

export const EPILOGUE = Object.freeze({
  relight: L([
    { speaker: '내레이션', text: '카일런은 왕좌의 불지기가 되었다. 미라는 매일 저녁 그에게 그의 이야기를 읽어 주었다.' },
    { speaker: '내레이션', text: '보린은 요새의 대장간을 다시 세웠다. 첫 번째로 만든 것은 두 사람 몫의 국솥이었다.' },
    { speaker: '내레이션', text: '세렌은 불지기 곁에 남았다. 노아의 얼굴은 끝내 돌아오지 않았지만, 그 이름은 매일 불렀다.', if: 'seren_spared' },
    { speaker: '내레이션', text: '미라의 기록 마지막 장에는 두 이름이 나란히 적혔다. 세렌, 그리고 노아.', if: 'seren_slain' },
    { speaker: '보린', text: '감자부터, 소금은 나중에. 이번엔 안 틀렸다.', if: 'quest_borin' },
    { speaker: '내레이션', text: '미라의 기록은 나라에서 가장 두꺼운 책이 되었다. 누구의 기억도 다시는 땔감이 되지 않았다.', if: 'quest_mira' },
    { speaker: '내레이션', text: '나무를 깎아 만든 작은 말은 왕좌 곁 창틀에 놓였다.', if: 'quest_noah' },
    { speaker: '카엘', text: '느티말 사람들이 집들이한대. 다들 와. 밥은 내가 산다.', if: 'kael' },
    { speaker: '내레이션', text: '왕좌 아래에서 끝없는 회랑이 열렸다. 태워졌던 기억 가운데 주인을 찾지 못한 것들이 그곳에 남았다.' },
  ]),
  extinguish: L([
    { speaker: '내레이션', text: '그해 겨울은 길고 혹독했다. 사람들은 한곳에 모여 서로의 불을 지폈다.' },
    { speaker: '내레이션', text: '카일런은 브란의 이름을 지하묘지에 새기고, 그 옆에 리나의 이름을 새겼다.' },
    { speaker: '내레이션', text: '보린은 난로를 만들었고, 미라는 되찾은 노래를 아이들에게 가르쳤다.' },
    { speaker: '내레이션', text: '세렌은 돌아온 노아의 얼굴을 그림으로 그렸다. 그리고 겨울 내내 병자들을 돌보았다.', if: 'seren_spared' },
    { speaker: '내레이션', text: '카일런은 세렌의 성표를 묘지에 묻고, 세렌이 끝내 다시 보지 못한 얼굴의 이름을 함께 새겼다.', if: 'seren_slain' },
    { speaker: '보린', text: '감자부터, 소금은 나중에. 첫눈 오는 날 다 같이 먹자.', if: 'quest_borin' },
    { speaker: '내레이션', text: '미라의 기록은 긴 겨울 동안 집집마다 돌며 읽혔다.', if: 'quest_mira' },
    { speaker: '내레이션', text: '아이들이 가장 좋아한 장난감은 배에 "노아"라고 새겨진 나무 말이었다.', if: 'quest_noah' },
    { speaker: '카엘', text: '느티말 사람들이 집들이한대. 다들 와. 밥은 내가 산다.', if: 'kael' },
    { speaker: '내레이션', text: '왕좌 아래에서 끝없는 회랑이 열렸다. 태워졌던 기억 가운데 주인을 찾지 못한 것들이 그곳에 남았다.' },
  ]),
});
