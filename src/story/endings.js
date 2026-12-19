// 최종 선택과 두 엔딩·에필로그 대사 데이터: 불씨를 잇다/끄다, 각자의 결말 (순수)

const L = (lines) => Object.freeze(lines);

export const FINAL_CHOICE = Object.freeze({
  prompt: '불꽃의 심장이, 여섯 명에게 묻는다. 무엇을 택하느냐.',
  options: Object.freeze([
    { id: 'relight', label: '불씨를 잇다 — 알드릭의 모든 기억으로 불꽃을 지핀다' },
    { id: 'extinguish', label: '불꽃을 끄다 — 안개를 끝내고 잃은 기억을 되찾는다' },
  ]),
});

export const ENDING_RELIGHT = L([
  { speaker: '알드릭', text: '내 기억을, 모두 드리겠습니다.' },
  { speaker: '세렌', text: '그대가 잊으면, 우리는...' },
  { speaker: '알드릭', text: '내가, 잊는 것뿐입니다.' },
  { speaker: '내레이션', text: '잿빛 안개가, 서서히 걷혔다.' },
  { speaker: '내레이션', text: '여섯 명은, 그대를 잊지 않았다.' },
]);

export const ENDING_EXTINGUISH = L([
  { speaker: '세렌', text: '불꽃은, 백성을 가둔 것입니다.' },
  { speaker: '보린', text: '됐어! 안개는, 꺼버린다.' },
  { speaker: '내레이션', text: '잿빛 안개가, 한꺼번에 걷혔다.' },
  { speaker: '알드릭', text: '누나의 얼굴이, 떠오른다.' },
  { speaker: '알드릭', text: '그러나, 새벽은 옵니다.' },
]);

export const EPILOGUE = Object.freeze({
  relight: L([
    { speaker: '알드릭', text: '이름을 모른 채, 등불을 지켰다.' },
    { speaker: '보린', text: '형제의 빈 좌석을 두 개 놨다.' },
    { speaker: '리라', text: '남의 노래를 대신 불러 주었다.' },
    { speaker: '세렌', text: '잊힌 것을 모아, 이름을 지켰다.' },
    { speaker: '카엘', text: '여섯 명의 자리를 지켰다.' },
  ]),
  extinguish: L([
    { speaker: '알드릭', text: '누이의 이름을 되찾아, 왕궁을 지켰다.' },
    { speaker: '보린', text: '첫 망치를 쥐고, 대장간을 열었다.' },
    { speaker: '리라', text: '엄마의 노래를 불렀고, 숲이 피었다.' },
    { speaker: '세렌', text: '진실을 만나, 고백했다.' },
    { speaker: '카엘', text: '이번엔 함께 살기로 했다.' },
  ]),
});
