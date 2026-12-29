// 최종 선택과 두 엔딩·에필로그 대사 데이터: 불씨를 잇다/끄다, 각자의 결말 (순수)

const L = (lines) => Object.freeze(lines);

export const FINAL_CHOICE = Object.freeze({
  prompt: '불꽃의 심장이 묻는다. 무엇을 택하느냐.',
  options: Object.freeze([
    { id: 'relight', label: '불씨를 잇다 — 카일런의 기억을 바쳐 불꽃을 지핀다' },
    { id: 'extinguish', label: '불꽃을 끄다 — 안개를 끝내고 잃은 기억을 되찾는다' },
  ]),
});

export const ENDING_RELIGHT = L([
  { speaker: '카일런', text: '제 기억을, 모두 드릴게요.' },
  { speaker: '보린', text: '바보 같은 소리 마라. 우린 널 안 잊는다.' },
  { speaker: '카일런', text: '잊어도 괜찮아요. 불은 이어지니까요.' },
  { speaker: '내레이션', text: '잿빛 안개가 서서히 걷혔다.' },
  { speaker: '내레이션', text: '카일런은 이름을 잃었지만, 동료는 그를 기억했다.' },
]);

export const ENDING_EXTINGUISH = L([
  { speaker: '카일런', text: '이제 불꽃을 끌게요.' },
  { speaker: '미라', text: '그럼 잃은 기억이, 정말 돌아올까요?' },
  { speaker: '내레이션', text: '잿빛 안개가 한꺼번에 걷혔다.' },
  { speaker: '카일런', text: '비어 있던 얼굴이, 떠올라요.' },
  { speaker: '카일런', text: '많이 아프지만, 새벽은 와요.' },
]);

export const EPILOGUE = Object.freeze({
  relight: L([
    { speaker: '내레이션', text: '카일런은 이름 없이 등불을 지켰다.' },
    { speaker: '내레이션', text: '보린은 대장간에 빈 모루를 하나 더 놓았다.' },
    { speaker: '내레이션', text: '미라는 그의 이름을 매일 기록에 적었다.' },
  ]),
  extinguish: L([
    { speaker: '내레이션', text: '카일런은 되찾은 얼굴 앞에서 오래 울었다.' },
    { speaker: '내레이션', text: '보린은 첫 망치를 쥐고 대장간을 열었다.' },
    { speaker: '내레이션', text: '카엘은 이번엔 한곳에 머물기로 했다.' },
  ]),
});
